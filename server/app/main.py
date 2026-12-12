"""Plantify API: transactional Cash-on-Delivery orders and Plant Doctor ResNet18 inference.

Local development (from server/):
    .venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000

Docker (Render / Hugging Face Spaces / Cloud Run):
    uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-10000}
"""

from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from . import orders, predict
from .config import load_allowed_origins, load_settings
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

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=load_allowed_origins(),
    allow_origin_regex=r"^(https?://(localhost|127\.0\.0\.1)(:\d+)?|https://plantify-97f8d(--[a-zA-Z0-9-]+)?\.web\.app)$",
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(orders.router)
app.include_router(predict.router)


@app.get("/")
def root() -> dict:
    return {
        "service": "Plantify API",
        "status": "ok",
        "endpoints": ["/health", "/predict", "/orders"],
    }


@app.get("/health")
def health(request: Request) -> dict:
    model = request.app.state.model
    return {"status": "ok", "device": str(model.device), "classes": model.class_names}
