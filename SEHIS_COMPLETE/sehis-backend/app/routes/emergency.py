"""
Emergency routes — /api/emergency/...
FINAL UPDATED VERSION
"""

from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from app.extensions import db, socketio
from app.models import EmergencyCase

from app.models import (
    User,
    EmergencyAccessLog,
    Notification,
    EmergencyCase,
)

from app.utils import (
    success,
    error,
    get_current_user,
    roles_required,
)

emergency_bp = Blueprint("emergency", __name__)

# =========================================================
# DEMO PIN
# =========================================================
DEMO_EMERGENCY_PIN = "1234"


# =========================================================
# BUILD EMERGENCY CARD
# =========================================================
def _build_emergency_card(user):

    med = user.medical_data

    contacts = user.emergency_contacts

    primary = next(
        (c for c in contacts if c.is_primary),
        None,
    )

    card = {
        "health_id": user.health_id,
        "name": user.name,
        "dob": str(user.dob) if user.dob else None,
        "gender": user.gender,
        "blood_group": med.blood_group if med else None,
    }

    if med:
        card.update({
            "allergies": med.allergies,
            "chronic_diseases": med.chronic_diseases,
            "current_medications": med.current_medications,
            "past_surgeries": med.past_surgeries,
            "organ_donor": med.organ_donor,
            "doctor_name": med.doctor_name,
            "doctor_phone": med.doctor_phone,
            "hospital_name": med.hospital_name,
        })

    card["emergency_contact"] = (
        primary.to_dict()
        if primary else None
    )

    card["all_contacts"] = [
        c.to_dict()
        for c in contacts
    ]

    return card


# =========================================================
# ACCESS CARD USING PIN
# =========================================================
@emergency_bp.route("/access", methods=["POST"])
def access_by_pin():

    data = request.get_json(silent=True) or {}

    health_id = (
        data.get("health_id") or ""
    ).strip()

    pin = (
        data.get("pin") or ""
    ).strip()

    if not health_id or not pin:
        return error(
            "health_id and pin are required."
        )

    if pin != DEMO_EMERGENCY_PIN:
        return error(
            "Incorrect PIN.",
            401
        )

    patient = User.query.filter_by(
        health_id=health_id
    ).first()

    if not patient:
        return error(
            "Patient not found.",
            404
        )

    # Log access
    log = EmergencyAccessLog(
        patient_id=patient.id,
        accessed_by=None,
        accessor_role="anonymous",
        access_method="pin",
        ip_address=request.remote_addr,
    )

    db.session.add(log)

    # Notification
    notif = Notification(
        user_id=patient.id,
        type="access",
        title="Emergency Card Accessed",
        body="Your emergency health card was accessed.",
    )

    db.session.add(notif)

    db.session.commit()

    return success(
        data=_build_emergency_card(patient)
    )


# =========================================================
# GET OWN CARD
# =========================================================
@emergency_bp.route("/card", methods=["GET"])
@jwt_required()
def get_own_card():

    user = get_current_user()

    if not user:
        return error(
            "User not found.",
            404
        )

    return success(
        data=_build_emergency_card(user)
    )


# =========================================================
# GET PATIENT CARD
# =========================================================
@emergency_bp.route("/card/<health_id>", methods=["GET"])
@jwt_required()
@roles_required(
    "doctor",
    "admin",
    "responder",
    "hospital"
)
def get_patient_card(health_id):

    accessor = get_current_user()

    patient = User.query.filter_by(
        health_id=health_id
    ).first()

    if not patient:
        return error(
            "Patient not found.",
            404
        )

    log = EmergencyAccessLog(
        patient_id=patient.id,
        accessed_by=accessor.id,
        accessor_role=accessor.role,
        access_method="role_access",
        ip_address=request.remote_addr,
    )

    db.session.add(log)

    notif = Notification(
        user_id=patient.id,
        type="access",
        title="Emergency Card Viewed",
        body=f"{accessor.name} accessed your emergency card.",
    )

    db.session.add(notif)

    db.session.commit()

    return success(
        data=_build_emergency_card(patient)
    )


# =========================================================
# CREATE EMERGENCY
# =========================================================
@emergency_bp.route("/create", methods=["POST"])
@jwt_required()
def create_emergency():

    user = get_current_user()

    data = request.get_json(silent=True) or {}

    emergency = EmergencyCase(
        patient_id=user.id,

        latitude=data.get("latitude"),

        longitude=data.get("longitude"),

        emergency_type=data.get(
            "emergency_type"
        ),

        notes=data.get("notes"),

        status="pending",
    )

    db.session.add(emergency)

    # Notify responders
    responders = User.query.filter(
        User.role.in_([
            "doctor",
            "responder",
            "hospital",
        ])
    ).all()

    for responder in responders:

        notif = Notification(
            user_id=responder.id,
            type="alert",
            title="🚨 Emergency Alert",
            body=f"{user.name} needs emergency help.",
        )

        db.session.add(notif)

    db.session.commit()
    socketio.emit(
    "new_emergency",
    emergency.to_dict()
)

    return success(
        data=emergency.to_dict(),
        message="Emergency alert created successfully."
    )


# =========================================================
# GET ALL EMERGENCY CASES
# =========================================================
@emergency_bp.route("/cases", methods=["GET"])
@jwt_required()
@roles_required(
    "doctor",
    "admin",
    "responder",
    "hospital"
)
def get_cases():

    cases = (
        EmergencyCase.query
        .order_by(
            EmergencyCase.created_at.desc()
        )
        .all()
    )

    return success(
        data=[
            c.to_dict()
            for c in cases
        ]
    )


# =========================================================
# GET MY EMERGENCIES
# =========================================================
@emergency_bp.route("/my-cases", methods=["GET"])
@jwt_required()
def get_my_cases():

    user = get_current_user()

    cases = (
        EmergencyCase.query
        .filter_by(patient_id=user.id)
        .order_by(
            EmergencyCase.created_at.desc()
        )
        .all()
    )

    return success(
        data=[
            c.to_dict()
            for c in cases
        ]
    )


# =========================================================
# ACCEPT EMERGENCY
# =========================================================

@emergency_bp.route(
    "/cases/<int:case_id>/accept",
    methods=["PUT"]
)
@jwt_required()
def accept_case(case_id):

    user = get_current_user()

    case = EmergencyCase.query.get(case_id)

    if not case:

        return error(
            "Emergency case not found.",
            404
        )

    case.responder_id = user.id

    case.status = "accepted"

    notif = Notification(
        user_id=case.patient_id,
        type="alert",
        title="Emergency Accepted",
        body=f"{user.name} accepted your emergency request.",
    )

    db.session.add(notif)

    db.session.commit()

    return success(
        data=case.to_dict(),
        message="Emergency accepted."
    )
# =========================================================
# UPDATE CASE STATUS
# =========================================================

@emergency_bp.route(
    "/cases/<int:case_id>/status",
    methods=["PUT"]
)
@jwt_required()
def update_case_status(case_id):

    data = request.get_json(
        silent=True
    ) or {}

    status = data.get("status")

    allowed = [
        "pending",
        "accepted",
        "on_the_way",
        "resolved",
        "cancelled",
    ]

    if status not in allowed:

        return error(
            "Invalid status."
        )

    case = EmergencyCase.query.get(case_id)

    if not case:

        return error(
            "Case not found.",
            404
        )

    case.status = status

    db.session.commit()

    return success(
        data=case.to_dict(),
        message="Status updated."
    )

# =========================================================
# GET NOTIFICATIONS
# =========================================================
@emergency_bp.route(
    "/notifications",
    methods=["GET"]
)
@jwt_required()
def get_notifications():

    user = get_current_user()

    notifs = (
        Notification.query
        .filter_by(user_id=user.id)
        .order_by(
            Notification.created_at.desc()
        )
        .limit(50)
        .all()
    )

    unread = sum(
        1
        for n in notifs
        if not n.is_read
    )

    return success(
        data={
            "notifications": [
                n.to_dict()
                for n in notifs
            ],
            "unread_count": unread,
        }
    )


# =========================================================
# MARK ONE NOTIFICATION READ
# =========================================================
@emergency_bp.route(
    "/notifications/<int:notif_id>/read",
    methods=["PUT"]
)
@jwt_required()
def mark_read(notif_id):

    user = get_current_user()

    notif = Notification.query.filter_by(
        id=notif_id,
        user_id=user.id,
    ).first()

    if not notif:
        return error(
            "Notification not found.",
            404
        )

    notif.is_read = True

    db.session.commit()

    return success(
        message="Marked as read."
    )

# =========================================================
# MARK ALL NOTIFICATIONS READ
# =========================================================
@emergency_bp.route(
    "/notifications/read-all",
    methods=["PUT"]
)
@jwt_required()
def mark_all_read():

    user = get_current_user()

    Notification.query.filter_by(
        user_id=user.id,
        is_read=False,
    ).update({
        "is_read": True
    })

    db.session.commit()

    return success(
        message="All notifications marked as read."
    )