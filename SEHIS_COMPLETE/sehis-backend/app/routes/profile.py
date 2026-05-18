"""
Profile routes — /api/profile/...

GET  /api/profile/          → get own profile + contacts
PUT  /api/profile/          → update own profile
GET  /api/profile/contacts  → list emergency contacts
POST /api/profile/contacts  → add emergency contact
PUT  /api/profile/contacts/<id>   → update one contact
DELETE /api/profile/contacts/<id> → delete one contact
"""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models import EmergencyContact
from app.utils  import success, error, get_current_user

profile_bp = Blueprint("profile", __name__)


# ── GET /api/profile/ ────────────────────────────────────────────
@profile_bp.route("/", methods=["GET"])
@jwt_required()
def get_profile():
    user = get_current_user()
    if not user:
        return error("User not found.", 404)

    contacts = [c.to_dict() for c in user.emergency_contacts]
    return success(data={"user": user.to_dict(), "emergency_contacts": contacts})


# ── PUT /api/profile/ ────────────────────────────────────────────
@profile_bp.route("/", methods=["PUT"])
@jwt_required()
def update_profile():
    """
    Update editable profile fields.
    Send only the fields you want to change.

    {
      "name": "New Name",
      "phone": "+91 ...",
      "dob": "1995-04-12",
      "gender": "Male",
      "address": "..."
    }
    """
    user = get_current_user()
    if not user:
        return error("User not found.", 404)

    data = request.get_json(silent=True) or {}

    EDITABLE = ("name", "phone", "dob", "gender", "address")
    for field in EDITABLE:
        if field in data:
            setattr(user, field, data[field])

    db.session.commit()
    return success(data=user.to_dict(), message="Profile updated successfully.")


# ── GET /api/profile/contacts ────────────────────────────────────
@profile_bp.route("/contacts", methods=["GET"])
@jwt_required()
def list_contacts():
    user = get_current_user()
    return success(data=[c.to_dict() for c in user.emergency_contacts])


# ── POST /api/profile/contacts ───────────────────────────────────
@profile_bp.route("/contacts", methods=["POST"])
@jwt_required()
def add_contact():
    """
    Add an emergency contact.
    { "contact_name": "...", "phone": "...", "relationship": "...", "is_primary": false }
    """
    user = get_current_user()
    data = request.get_json(silent=True) or {}

    if not data.get("contact_name") or not data.get("phone"):
        return error("contact_name and phone are required.")

    # If new contact is primary, unset others
    if data.get("is_primary"):
        for c in user.emergency_contacts:
            c.is_primary = False

    contact = EmergencyContact(
        user_id      = user.id,
        contact_name = data["contact_name"],
        phone        = data["phone"],
        relationship = data.get("relationship", ""),
        is_primary   = data.get("is_primary", False),
    )
    db.session.add(contact)
    db.session.commit()
    return success(data=contact.to_dict(), message="Contact added.", status=201)


# ── PUT /api/profile/contacts/<id> ───────────────────────────────
@profile_bp.route("/contacts/<int:contact_id>", methods=["PUT"])
@jwt_required()
def update_contact(contact_id):
    user    = get_current_user()
    contact = EmergencyContact.query.filter_by(id=contact_id, user_id=user.id).first()
    if not contact:
        return error("Contact not found.", 404)

    data = request.get_json(silent=True) or {}

    if data.get("is_primary"):
        for c in user.emergency_contacts:
            c.is_primary = False

    for field in ("contact_name", "phone", "relationship", "is_primary"):
        if field in data:
            setattr(contact, field, data[field])

    db.session.commit()
    return success(data=contact.to_dict(), message="Contact updated.")


# ── DELETE /api/profile/contacts/<id> ───────────────────────────
@profile_bp.route("/contacts/<int:contact_id>", methods=["DELETE"])
@jwt_required()
def delete_contact(contact_id):
    user    = get_current_user()
    contact = EmergencyContact.query.filter_by(id=contact_id, user_id=user.id).first()
    if not contact:
        return error("Contact not found.", 404)

    db.session.delete(contact)
    db.session.commit()
    return success(message="Contact deleted.")
