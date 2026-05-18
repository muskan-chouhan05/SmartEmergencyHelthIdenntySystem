"""
Admin routes — /api/admin/...   (admin role only)

GET  /api/admin/users                  → list all users (with search/filter)
GET  /api/admin/users/<id>             → get any user's full profile
PUT  /api/admin/users/<id>/deactivate  → deactivate a user
PUT  /api/admin/users/<id>/activate    → reactivate a user
GET  /api/admin/stats                  → system-level stats
GET  /api/admin/logs                   → recent emergency access logs
"""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_, func

from app.extensions import db
from app.models import User, MedicalData, EmergencyAccessLog
from app.utils  import success, error, roles_required

admin_bp = Blueprint("admin", __name__)


# ── GET /api/admin/users ─────────────────────────────────────────
@admin_bp.route("/users", methods=["GET"])
@jwt_required()
@roles_required("admin", "doctor", "hospital")
def list_users():
    """
    List users. Supports query params:
      ?role=patient          filter by role
      ?search=arjun          search by name or email
      ?blood_group=B%2B      filter by blood group (doctor / hospital use)
      ?page=1&per_page=20    pagination
    """
    role_filter   = request.args.get("role")
    search        = request.args.get("search", "").strip()
    blood_filter  = request.args.get("blood_group")
    page          = int(request.args.get("page", 1))
    per_page      = min(int(request.args.get("per_page", 20)), 100)

    query = User.query

    if role_filter:
        query = query.filter(User.role == role_filter)

    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(User.name.ilike(like), User.email.ilike(like), User.health_id.ilike(like))
        )

    if blood_filter:
        # Join medical_data to filter by blood group
        query = (
            query
            .join(MedicalData, MedicalData.user_id == User.id)
            .filter(MedicalData.blood_group == blood_filter)
        )

    paginated = query.order_by(User.created_at.desc()).paginate(page=page, per_page=per_page, error_out=False)

    return success(data={
        "users":      [u.to_dict() for u in paginated.items],
        "total":      paginated.total,
        "page":       page,
        "per_page":   per_page,
        "total_pages": paginated.pages,
    })


# ── GET /api/admin/users/<id> ────────────────────────────────────
@admin_bp.route("/users/<int:user_id>", methods=["GET"])
@jwt_required()
@roles_required("admin", "doctor", "hospital")
def get_user(user_id):
    user = db.session.get(User, user_id)
    if not user:
        return error("User not found.", 404)

    data = user.to_dict()
    if user.medical_data:
        data["medical_data"]       = user.medical_data.to_dict()
    data["emergency_contacts"] = [c.to_dict() for c in user.emergency_contacts]
    return success(data=data)


# ── PUT /api/admin/users/<id>/deactivate ─────────────────────────
@admin_bp.route("/users/<int:user_id>/deactivate", methods=["PUT"])
@jwt_required()
@roles_required("admin")
def deactivate_user(user_id):
    user = db.session.get(User, user_id)
    if not user:
        return error("User not found.", 404)
    if user.role == "admin":
        return error("Cannot deactivate an admin account.")
    user.is_active = False
    db.session.commit()
    return success(message=f"User {user.health_id} has been deactivated.")


# ── PUT /api/admin/users/<id>/activate ───────────────────────────
@admin_bp.route("/users/<int:user_id>/activate", methods=["PUT"])
@jwt_required()
@roles_required("admin")
def activate_user(user_id):
    user = db.session.get(User, user_id)
    if not user:
        return error("User not found.", 404)
    user.is_active = True
    db.session.commit()
    return success(message=f"User {user.health_id} has been activated.")


# ── GET /api/admin/stats ─────────────────────────────────────────
@admin_bp.route("/stats", methods=["GET"])
@jwt_required()
@roles_required("admin")
def stats():
    from datetime import datetime, timedelta

    now      = datetime.utcnow()
    week_ago = now - timedelta(days=7)

    total_users   = User.query.count()
    new_this_week = User.query.filter(User.created_at >= week_ago).count()

    role_counts = dict(
        db.session.query(User.role, func.count(User.id))
        .group_by(User.role).all()
    )

    total_accesses = EmergencyAccessLog.query.count()

    return success(data={
        "total_users":       total_users,
        "new_this_week":     new_this_week,
        "role_breakdown":    role_counts,
        "emergency_accesses": total_accesses,
    })


# ── GET /api/admin/logs ──────────────────────────────────────────
@admin_bp.route("/logs", methods=["GET"])
@jwt_required()
@roles_required("admin")
def access_logs():
    logs = (
        EmergencyAccessLog.query
        .order_by(EmergencyAccessLog.accessed_at.desc())
        .limit(50).all()
    )
    return success(data=[l.to_dict() for l in logs])
