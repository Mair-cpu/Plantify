"""POST /orders: server-authoritative cash-on-delivery order creation (guest & authenticated)."""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends
from firebase_admin import firestore
from pydantic import BaseModel, Field, field_validator

from .errors import ApiError
from .firebase_app import get_db, optional_user

router = APIRouter()

_PHONE = re.compile(r"^[0-9+()\-\s]{7,20}$")
_GUEST_ID = re.compile(r"^[A-Za-z0-9_-]{1,64}$")


class OrderItemIn(BaseModel):
    productId: str = Field(min_length=1, max_length=128)
    quantity: int = Field(ge=1, le=99)

    @field_validator("productId")
    @classmethod
    def _no_slash(cls, value: str) -> str:
        if "/" in value:
            raise ValueError("invalid product id")
        return value


class ShippingAddressIn(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: str
    line: str = Field(min_length=1, max_length=200)
    city: str = Field(min_length=1, max_length=100)

    @field_validator("name", "line", "city")
    @classmethod
    def _strip(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("must not be empty")
        return value

    @field_validator("phone")
    @classmethod
    def _phone(cls, value: str) -> str:
        value = value.strip()
        if not _PHONE.match(value):
            raise ValueError("enter a valid phone number")
        return value


class OrderIn(BaseModel):
    items: list[OrderItemIn] = Field(min_length=1, max_length=50)
    shippingAddress: ShippingAddressIn
    guestId: Optional[str] = Field(default=None, max_length=64)

    @field_validator("guestId")
    @classmethod
    def _clean_guest_id(cls, value: Optional[str]) -> Optional[str]:
        if value is None:
            return None
        cleaned = value.strip()
        if not cleaned or not _GUEST_ID.match(cleaned):
            return None
        return cleaned


def _create_order(db, uid: str, order: OrderIn, has_server_cart: bool) -> dict:
    # Merge duplicate lines so stock is checked against the combined quantity.
    wanted: dict[str, int] = {}
    for item in order.items:
        wanted[item.productId] = min(99, wanted.get(item.productId, 0) + item.quantity)

    order_ref = db.collection("orders").document()
    product_refs = {pid: db.collection("products").document(pid) for pid in wanted}

    @firestore.transactional
    def run(transaction) -> dict:
        snapshots = {pid: ref.get(transaction=transaction) for pid, ref in product_refs.items()}

        lines = []
        total_cents = 0
        for pid, quantity in wanted.items():
            snap = snapshots[pid]
            if not snap.exists:
                raise ApiError(409, "product_not_found", "One of the items in your cart is no longer available.")
            data = snap.to_dict()
            name = str(data.get("name", "Item"))
            stock = int(data.get("stock", 0))
            if stock < quantity:
                message = (
                    f"Sorry, {name} is out of stock."
                    if stock <= 0
                    else f"Sorry, only {stock} of {name} left. Please lower the quantity."
                )
                raise ApiError(409, "out_of_stock", message)
            price = float(data.get("price", 0))
            total_cents += round(price * 100) * quantity
            lines.append({"productId": pid, "name": name, "price": price, "quantity": quantity, "stock": stock})

        created_at = datetime.now(timezone.utc).isoformat()
        doc = {
            "userId": uid,
            "items": [
                {k: line[k] for k in ("productId", "name", "price", "quantity")} for line in lines
            ],
            "totalAmount": total_cents / 100,
            "paymentMethod": "cod",
            "status": "pending",
            "shippingAddress": order.shippingAddress.model_dump(),
            "createdAt": created_at,
        }
        transaction.set(order_ref, doc)
        for line in lines:
            transaction.update(product_refs[line["productId"]], {"stock": line["stock"] - line["quantity"]})
            if has_server_cart:
                transaction.delete(
                    db.collection("users").document(uid).collection("cart").document(line["productId"])
                )
        return doc

    doc = run(db.transaction())
    return {"id": order_ref.id, **doc}


@router.post("/orders", status_code=201)
def create_order(order: OrderIn, user: Optional[dict] = Depends(optional_user)) -> dict:
    has_server_cart = user is not None
    uid = user["uid"] if user is not None else (order.guestId or "guest")
    return _create_order(get_db(), uid, order, has_server_cart)
