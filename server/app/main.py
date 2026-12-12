"""Plantify API (runs locally for v1): orders and Plant Doctor prediction.

Run from the server directory:
    .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from . import orders, predict
from .config import load_settings
from .errors import install_error_handlers
from .firebase_app import init_firebase


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = load_settings()
    init_firebase(settings)
    app.state.settings = settings
    app.state.model = predict.load_model(settings)  # loaded once at startup
    yield


app = FastAPI(title="Plantify API", lifespan=lifespan)
install_error_handlers(app)


def _origins() -> list[str]:
    return load_settings().allowed_origins


app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins(),
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(orders.router)
app.include_router(predict.router)


@app.get("/health")
def health(request: Request) -> dict:
    model = request.app.state.model
    return {"status": "ok", "device": str(model.device), "classes": model.class_names}
