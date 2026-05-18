from flask import request, jsonify
from models.profile_model import Profile
from app.extensions import db


def create_profile():

    data = request.json

    profile = Profile(
        user_id=data["user_id"],
        blood_group=data["blood_group"],
        allergies=data["allergies"],
        diseases=data["diseases"],
        medications=data["medications"],
        emergency_contact=data["emergency_contact"],
        address=data["address"],
        age=data["age"],
        gender=data["gender"]
    )

    db.session.add(profile)
    db.session.commit()

    return jsonify({
        "message": "Profile created successfully"
    })


def get_profile(user_id):

    profile = Profile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({
            "message": "Profile not found"
        }), 404

    return jsonify({
        "id": profile.id,
        "user_id": profile.user_id,
        "blood_group": profile.blood_group,
        "allergies": profile.allergies,
        "diseases": profile.diseases,
        "medications": profile.medications,
        "emergency_contact": profile.emergency_contact,
        "address": profile.address,
        "age": profile.age,
        "gender": profile.gender
    })


def update_profile(user_id):

    profile = Profile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({
            "message": "Profile not found"
        }), 404

    data = request.json

    profile.blood_group = data["blood_group"]
    profile.allergies = data["allergies"]
    profile.diseases = data["diseases"]
    profile.medications = data["medications"]
    profile.emergency_contact = data["emergency_contact"]
    profile.address = data["address"]
    profile.age = data["age"]
    profile.gender = data["gender"]

    db.session.commit()

    return jsonify({
        "message": "Profile updated successfully"
    })


def delete_profile(user_id):

    profile = Profile.query.filter_by(user_id=user_id).first()

    if not profile:
        return jsonify({
            "message": "Profile not found"
        }), 404

    db.session.delete(profile)
    db.session.commit()

    return jsonify({
        "message": "Profile deleted successfully"
    })