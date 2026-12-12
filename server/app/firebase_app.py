"""Firebase Admin initialisation and ID-token verification dependencies."""

from __future__ import annotations

from typing import Optional

import firebase_admin
from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from firebase_admin import auth, credentials, firestore

from .config import Settings
from .errors import ApiError

_bearer = HTTPBearer(auto_error=False)
_db = None


def init_firebase(settings: Settings) -> None:
    global _db
    if not firebase_admin._apps:
        if settings.service_account_info is not None:
            cred = credentials.Certificate(settings.service_account_info)
        elif settings.service_account_path is not None:
            cred = credentials.Certificate(str(settings.service_account_path))
        else:
            raise RuntimeError(
                "Firebase Admin credentials are missing. Configure FIREBASE_SERVICE_ACCOUNT_JSON "
                "or FIREBASE_SERVICE_ACCOUNT_PATH."
            )
        firebase_admin.initialize_app(cred)
    _db = firestore.client()


def get_db():
    if _db is None:
        raise RuntimeError("Firebase has not been initialised.")
    return _db


def current_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
) -> dict:
    """Verifies the Firebase ID token on strictly protected routes."""
    if creds is None or not creds.credentials:
        raise ApiError(401, "unauthorized", "Please sign in to continue.")
    try:
        return auth.verify_id_token(creds.credentials)
    except Exception as exc:  # invalid, expired or revoked token
        raise ApiError(401, "unauthorized", "Your session has expired. Please sign in again.") from exc


def optional_user(
    creds: Optional[HTTPAuthorizationCredentials] = Depends(_bearer),
) -> Optional[dict]:
    """Returns verified Firebase token claims when a Bearer token is supplied, or None for guests."""
    if creds is None or not creds.credentials:
        return None
    try:
        return auth.verify_id_token(creds.credentials)
    except Exception as exc:
        raise ApiError(401, "unauthorized", "Your session has expired. Please sign in again.") from exc
