"""
Auth routes — /api/auth/

POST /api/auth/register                    Create account + send verification email
POST /api/auth/login                       Login (requires verified email)
GET  /api/auth/me                          Current user info (JWT)
GET  /api/auth/verify-email/<token>        Verify email from link in email
POST /api/auth/resend-verification         Resend verification email
"""
from flask import request
from flask_cors import cross_origin
import re
import os
from flask import Blueprint, request
from flask_jwt_extended import create_access_token, jwt_required

from app.extensions import db
from app.models     import User, MedicalData, EmergencyContact, Notification
from app.utils      import (
    hash_password, check_password, generate_health_id,
    success, error, get_current_user
)

auth_bp = Blueprint("auth", __name__)

# ── Helper ────────────────────────────────────────────────────────
def _valid_email(email: str) -> bool:
    return bool(re.match(r"^[^@\s]+@[^@\s]+\.[^@\s]+$", email))

def _verification_url(token: str) -> str:
    """Build the frontend URL the user clicks in their email."""
    frontend = os.getenv("FRONTEND_URL", "http://localhost:3000")
    return f"{frontend}/verify-email/{token}"


# ── POST /api/auth/register ───────────────────────────────────────
@auth_bp.route("/register", methods=["POST"])
def register():
    data     = request.get_json(silent=True) or {}
    name     = (data.get("name")     or "").strip()
    email    = (data.get("email")    or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not name:
        return error("Name is required.")
    if not email or not _valid_email(email):
        return error("A valid email address is required.")
    if not password or len(password) < 6:
        return error("Password must be at least 6 characters.")
    if User.query.filter_by(email=email).first():
        return error("An account with this email already exists.", 409)

    role = data.get("role", "patient")
    if role not in ("patient", "doctor", "admin", "responder", "hospital"):
        role = "patient"

    health_id = generate_health_id(role)
    while User.query.filter_by(health_id=health_id).first():
        health_id = generate_health_id(role)

    user = User(
        health_id     = health_id,
        name          = name,
        email         = email,
        password_hash = hash_password(password),
        role          = role,
        phone         = data.get("phone")   or None,
        dob           = data.get("dob")     or None,
        gender        = data.get("gender")  or None,
        address       = data.get("address") or None,
        email_verified = False,
    )

    # Generate verification token before first commit
    token = user.generate_verification_token()

    db.session.add(user)
    db.session.flush()

    if role == "patient":
        db.session.add(MedicalData(user_id=user.id))

    ec = data.get("emergency_contact") or {}
    if ec.get("contact_name") and ec.get("phone"):
        db.session.add(EmergencyContact(
            user_id      = user.id,
            contact_name = ec["contact_name"],
            phone        = ec["phone"],
            relationship = ec.get("relationship", "Family"),
            is_primary   = True,
        ))

    db.session.add(Notification(
        user_id = user.id,
        type    = "system",
        title   = "Welcome to SEHIS!",
        body    = f"Your health ID is {health_id}. Please verify your email to activate your account.",
    ))

    db.session.commit()

    # Send both welcome + verification emails
    verify_url = _verification_url(token)
    try:
        from app.utils.mailer import send_verification_email, send_welcome_email
        send_welcome_email(name, email, health_id)
        send_verification_email(name, email, verify_url)
    except Exception:
        pass  # email failure never blocks registration

    # Do NOT return a JWT yet — user must verify email first
    return success(
        data    = {
            "user":             user.to_dict(),
            "email_verified":   False,
            "requires_verification": True,
        },
        message = (
            f"Account created! Your health ID is {health_id}. "
            f"Please check your email ({email}) and click the verification link."
        ),
        status  = 201,
    )

# ── POST /api/auth/login ──────────────────────────────────────────
@cross_origin(origins="http://localhost:3000")
@auth_bp.route("/login", methods=["POST", "OPTIONS"])
def login():

    # Handle CORS preflight request
    if request.method == "OPTIONS":
        return {}, 200

    data     = request.get_json(silent=True) or {}
    email    = (data.get("email") or "").strip().lower()
    password = (data.get("password") or "").strip()

    if not email or not password:
        return error("Email and password are required.")

    user = User.query.filter_by(email=email).first()

    if not user or not check_password(password, user.password_hash):
        return error("Invalid email or password.", 401)

    if not user.is_active:
        return error("Account deactivated. Contact admin.", 403)

    # Block login until email is verified
    # if not user.email_verified:
    #     return error(
    #         "Please verify your email before logging in. "
    #         "Check your inbox or request a new verification link.",
    #         403,
    #     )

    # try:
    #     from app.utils.mailer import send_login_alert_email
    #     send_login_alert_email(user.name, user.email)
    # except Exception:
    #     pass

    token = create_access_token(identity=str(user.id))

    return success(
        data={
            "user": user.to_dict(),
            "token": token
        },
        message="Login successful.",
    )
# ── GET /api/auth/verify-email/<token> ───────────────────────────
@auth_bp.route("/verify-email/<token>", methods=["GET"])
def verify_email(token):
    """
    Called when user clicks the link in their verification email.
    Returns JSON — the React frontend reads this and shows a page.
    """
    user = User.query.filter_by(email_verification_token=token).first()

    if not user:
        return error("Invalid verification link. It may have already been used.", 404)

    ok, reason = user.verify_token(token)
    if not ok:
        return error(reason, 400)

    user.mark_verified()
    db.session.commit()

    # Send success confirmation email
    try:
        from app.utils.mailer import send_verification_success_email
        send_verification_success_email(user.name, user.email, user.health_id)
    except Exception:
        pass

    # Return a JWT so the frontend can log the user in immediately
    jwt_token = create_access_token(identity=str(user.id))
    return success(
        data    = {"user": user.to_dict(), "token": jwt_token},
        message = "Email verified successfully! You can now log in.",
    )


# ── POST /api/auth/resend-verification ───────────────────────────
@auth_bp.route("/resend-verification", methods=["POST"])
def resend_verification():
    """
    Body: { "email": "user@example.com" }
    Generates a fresh token and resends the verification email.
    Always returns 200 (security: don't reveal if email exists).
    """
    data  = request.get_json(silent=True) or {}
    email = (data.get("email") or "").strip().lower()

    if not email or not _valid_email(email):
        return error("A valid email address is required.")

    user = User.query.filter_by(email=email).first()

    # Security: always return success even if email not found
    if not user or user.email_verified:
        return success(
            message = "If that email exists and is unverified, a new link has been sent."
        )

    # Generate new token and save
    new_token = user.generate_verification_token()
    db.session.commit()

    verify_url = _verification_url(new_token)
    try:
        from app.utils.mailer import send_verification_email
        send_verification_email(user.name, user.email, verify_url)
    except Exception:
        pass

    return success(
        message = "A new verification email has been sent. Please check your inbox."
    )


# ── GET /api/auth/me ──────────────────────────────────────────────
@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user = get_current_user()
    if not user:
        return error("User not found.", 404)
    return success(data=user.to_dict())
