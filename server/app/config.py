"""Application settings loaded from environment variables (.env files)."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

SERVER_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = SERVER_DIR.parent

load_dotenv(ROOT_DIR / ".env")
load_dotenv(SERVER_DIR / ".env", override=True)

DEFAULT_LOCAL_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:4173",
    "http://127.0.0.1:4173",
)


def _resolve(raw: str) -> Path:
    path = Path(raw)
    if path.is_absolute():
        return path
    candidate = SERVER_DIR / path
    return candidate if candidate.exists() else ROOT_DIR / path


@dataclass(frozen=True)
class Settings:
    service_account_path: Path
    model_path: Path
    allowed_origins: list[str]
    uploads_dir: Path
    max_image_bytes: int = 8 * 1024 * 1024


def load_settings() -> Settings:
    service_account = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()
    model_path = os.getenv("MODEL_PATH", "./model/plant_disease_model.pth").strip()
    origins_raw = os.getenv("ALLOWED_ORIGINS", ",".join(DEFAULT_LOCAL_ORIGINS))
    if not service_account:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_PATH is not set in .env or server/.env")

    configured = [o.strip() for o in origins_raw.split(",") if o.strip()]
    merged_origins = list(dict.fromkeys([*configured, *DEFAULT_LOCAL_ORIGINS]))

    return Settings(
        service_account_path=_resolve(service_account),
        model_path=_resolve(model_path),
        allowed_origins=merged_origins,
        uploads_dir=SERVER_DIR / "uploads",
    )
