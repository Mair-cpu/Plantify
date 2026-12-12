"""CLI utility to grant or revoke the Firebase Auth admin custom claim."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

import firebase_admin
from dotenv import load_dotenv
from firebase_admin import auth, credentials


def init_firebase_admin() -> None:
    """Initialize Firebase Admin SDK from environment variables."""
    root_dir = Path(__file__).resolve().parent.parent
    load_dotenv(root_dir / ".env")
    load_dotenv(Path(__file__).resolve().parent / ".env", override=True)

    service_account_raw = os.getenv("FIREBASE_SERVICE_ACCOUNT_PATH", "").strip()
    if not service_account_raw:
        print(
            "Error: FIREBASE_SERVICE_ACCOUNT_PATH is not set in .env or server/.env.",
            file=sys.stderr,
        )
        sys.exit(1)

    service_account_path = Path(service_account_raw)
    if not service_account_path.is_absolute():
        candidate_server = Path(__file__).resolve().parent / service_account_path
        candidate_root = root_dir / service_account_path
        service_account_path = candidate_server if candidate_server.exists() else candidate_root

    if not service_account_path.exists():
        print(
            f"Error: Service account key file not found at {service_account_path}",
            file=sys.stderr,
        )
        sys.exit(1)

    if not firebase_admin._apps:
        cred = credentials.Certificate(str(service_account_path))
        firebase_admin.initialize_app(cred)


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Set or revoke the admin=true custom claim on a Plantify Firebase user."
    )
    target_group = parser.add_mutually_exclusive_group(required=True)
    target_group.add_argument("--email", help="User email address")
    target_group.add_argument("--uid", help="Firebase Auth UID")
    parser.add_argument(
        "--password",
        help="Optional new password (at least 6 chars) to set or create the admin user with",
    )
    parser.add_argument(
        "--revoke",
        action="store_true",
        help="Revoke admin claim instead of granting it",
    )
    args = parser.parse_args()

    init_firebase_admin()

    try:
        user = auth.get_user_by_email(args.email) if args.email else auth.get_user(args.uid)
        if args.password:
            user = auth.update_user(user.uid, password=args.password)
    except auth.UserNotFoundError:
        if not args.email or not args.password:
            raise
        user = auth.create_user(
            email=args.email,
            password=args.password,
            display_name="Plantify Admin",
        )
    existing_claims = dict(user.custom_claims or {})
    if args.revoke:
        existing_claims.pop("admin", None)
    else:
        existing_claims["admin"] = True

    auth.set_custom_user_claims(user.uid, existing_claims)
    action = "Revoked admin claim from" if args.revoke else "Granted admin=true claim to"
    print(f"{action} uid={user.uid} ({user.email or 'no-email'}).")
    print("User must sign out and back in (or refresh ID token) to pick up updated claims.")


if __name__ == "__main__":
    main()
