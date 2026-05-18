"""
Medical data routes — /api/medical/...

GET /api/medical/          → get own medical data
PUT /api/medical/          → update / save medical data
"""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from app.extensions import db
from app.models import MedicalData, Notification
from app.utils  import success, error, get_current_user

medical_bp = Blueprint("medical", __name__)


# ── GET /api/medical/ ────────────────────────────────────────────
@medical_bp.route("/", methods=["GET"])
@jwt_required()
def get_medical():
    user = get_current_user()
    if not user:
        return error("User not found.", 404)
    if not user.medical_data:
        return success(data=None, message="No medical data found.")
    return success(data=user.medical_data.to_dict())


# ── PUT /api/medical/ ────────────────────────────────────────────
@medical_bp.route("/", methods=["PUT"])
@jwt_required()
def update_medical():
    """
    Create or update the user's medical record.
    Send only the fields you want to save.

    Accepted fields:
      blood_group, height, weight,
      allergies (list), chronicDiseases (list),
      currentMedications (list), pastSurgeries (list), vaccinations (list),
      organDonor (bool), smokingStatus, alcoholUse,
      doctorName, doctorPhone, hospitalName,
      insuranceProvider, policyNumber
    """
    user = get_current_user()
    if not user:
        return error("User not found.", 404)

    data = request.get_json(silent=True) or {}

    # Get or create the medical row
    med = user.medical_data
    if not med:
        med = MedicalData(user_id=user.id)
        db.session.add(med)

    # ── Map frontend field names → model attributes ───────────────
    # (frontend uses camelCase, model uses snake_case)
    FIELD_MAP = {
        "blood_group":        "blood_group",
        "bloodGroup":         "blood_group",
        "height":             "height_cm",
        "weight":             "weight_kg",
        "allergies":          "allergies",
        "chronicDiseases":    "chronic_diseases",
        "currentMedications": "current_medications",
        "pastSurgeries":      "past_surgeries",
        "vaccinations":       "vaccinations",
        "organDonor":         "organ_donor",
        "smokingStatus":      "smoking_status",
        "alcoholUse":         "alcohol_use",
        "doctorName":         "doctor_name",
        "doctorPhone":        "doctor_phone",
        "hospitalName":       "hospital_name",
        "insuranceProvider":  "insurance_provider",
        "policyNumber":       "policy_number",
    }

    for front_key, model_attr in FIELD_MAP.items():
        if front_key in data:
            setattr(med, model_attr, data[front_key])

    db.session.flush()

    # Add a notification that data was updated
    notif = Notification(
        user_id = user.id,
        type    = "update",
        title   = "Medical Data Updated",
        body    = "Your health records have been saved successfully.",
    )
    db.session.add(notif)
    db.session.commit()

    return success(data=med.to_dict(), message="Medical data saved successfully.")
