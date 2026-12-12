"""Application settings loaded from environment variables (.env files or container env)."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Optional

from dotenv import load_dotenv

SERVER_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = SERVER_DIR.parent

load_dotenv(ROOT_DIR / ".env")
load_dotenv(SERVER_DIR / ".env", override=True)

DEFAULT_ALLOWED_ORIGINS = (
    "https://plantify-97f8d.web.app",
    "https://plantify-97f8d.firebaseapp.com",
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


def load_allowed_origins() -> list[str]:
    """Resolves CORS allowed origins, always including Firebase Hosting and localhost:5173."""
    origins_raw = os.getenv("ALLOWED_ORIGINS", "")
    configured = [o.strip().rstrip("/") for o in origins_raw.split(",") if o.strip()]
    return list(dict.fromkeys([*configured, *DEFAULT_ALLOWED_ORIGINS]))


def _parse_service_account_json(raw_json: str) -> dict[str, Any]:
    try:
        parsed = json.loads(raw_json)
    except json.JSONDecodeError as exc:
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_JSON does not contain valid JSON.") from exc
    if not isinstance(parsed, dict):
        raise RuntimeError("FIREBASE_SERVICE_ACCOUNT_JSON must decode to a JSON object.")
    private_key = parsed.get("private_key")
    if isinstance(private_key, str) and "\\n" in private_key:
        parsed = {**parsed, "private_key": private_key.replace("\\n", "\n")}
    return parsed


@dataclass(frozen=True)
class Settings:
    service_account_info: Optional[dict[str, Any]]
    service_account_path: Optional[Path]
    model_path: Path
    allowed_origins: list[str]
    uploads_dir: Path
    max_image_bytes: int = 8 * 1024 * 1024


def load_settings() -> Settings:
    service_account_json_raw = os.getenv("FIREBASE_SERVICE_ACCOUNT_JSON", "").strip()
    service_account_path_raw = os.getenv(
        "FIREBASE_SERVICE_ACCOUNT_PATH", "./serviceAccountKey.json"
    ).strip()
    model_path_raw = os.getenv("MODEL_PATH", "./model/plant_disease_model.pth").strip()

    service_account_info: Optional[dict[str, Any]] = None
    service_account_path: Optional[Path] = None

    if service_account_json_raw:
        service_account_info = _parse_service_account_json(service_account_json_raw)
    elif service_account_path_raw:
        resolved_key = _resolve(service_account_path_raw)
        if not resolved_key.is_file():
            raise RuntimeError(
                "Firebase Admin credentials not found: set FIREBASE_SERVICE_ACCOUNT_JSON "
                f"or provide a valid key file at {resolved_key}"
            )
        service_account_path = resolved_key
    else:
        raise RuntimeError(
            "Set FIREBASE_SERVICE_ACCOUNT_JSON or FIREBASE_SERVICE_ACCOUNT_PATH."
        )

    return Settings(
        service_account_info=service_account_info,
        service_account_path=service_account_path,
        model_path=_resolve(model_path_raw),
        allowed_origins=load_allowed_origins(),
        uploads_dir=SERVER_DIR / "uploads",
    )
