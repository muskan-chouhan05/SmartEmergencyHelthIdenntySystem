"""
app/utils/__init__.py — Shared helpers for all route files.
Imports db from extensions.py to avoid circular imports.
"""
import bcrypt
import random
from datetime import datetime
from functools import wraps
from flask import jsonify
from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request


# ── Password helpers ──────────────────────────────────────────────
def hash_password(plain: str) -> str:
    """Hash password with bcrypt (12 rounds)."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(plain.encode(), salt).decode()


def check_password(plain: str, hashed: str) -> bool:
    """Verify plain text password against bcrypt hash."""
    try:
        return bcrypt.checkpw(plain.encode(), hashed.encode())
    except Exception:
        return False


# ── Health ID generator ───────────────────────────────────────────
_PREFIX = {
    "patient":   "USR",
    "doctor":    "DOC",
    "admin":     "ADM",
    "responder": "RSP",
    "hospital":  "HSP",
}

def generate_health_id(role: str = "patient") -> str:
    """Generate a unique health ID like USR-2025-4782."""
    prefix = _PREFIX.get(role, "USR")
    year   = datetime.utcnow().year
    suffix = str(random.randint(1000, 9999))
    return f"{prefix}-{year}-{suffix}"


# ── Standard JSON responses ───────────────────────────────────────
def success(data=None, message="Success", status=200):
    body = {"success": True, "message": message}
    if data is not None:
        body["data"] = data
    return jsonify(body), status


def error(message="An error occurred", status=400):
    return jsonify({"success": False, "message": message}), status


# ── Current user helper ───────────────────────────────────────────
def get_current_user():
    """
    Return the User for the current JWT identity.
    Identity is stored as string(int) — we convert back to int here.
    Uses db.session.get() instead of deprecated Query.get().
    """
    from app.extensions import db
    from app.models import User
    try:
        user_id = get_jwt_identity()
        # SQLAlchemy 2.x: use db.session.get() instead of Model.query.get()
        return db.session.get(User, int(user_id))
    except Exception:
        return None


# ── Role-based access decorator ───────────────────────────────────
def roles_required(*allowed_roles):
    """
    Decorator to restrict a route to specific roles.
    Must be used AFTER @jwt_required() so the token is already validated.

    Usage:
        @jwt_required()
        @roles_required("admin")
        def admin_view(): ...
    """
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            user = get_current_user()
            if not user:
                return error("Authentication required.", 401)
            if user.role not in allowed_roles:
                return error(
                    f"Access denied. Required roles: {', '.join(allowed_roles)}.", 403
                )
            return fn(*args, **kwargs)
        return wrapper
    return decorator
