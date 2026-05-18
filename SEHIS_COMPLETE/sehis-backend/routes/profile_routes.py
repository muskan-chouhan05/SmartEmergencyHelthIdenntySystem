from flask import Blueprint
from controllers.profile_controller import create_profile, get_profile, update_profile, delete_profile
profile_bp = Blueprint("profile_bp", __name__)

@profile_bp.route("/profile", methods=["POST"])

def profile():
    return create_profile()

profile_bp.route('/<int:user_id>', methods=['GET'])(get_profile)
profile_bp.route('/<int:user_id>', methods=['PUT'])(update_profile)
profile_bp.route('/<int:user_id>', methods=['DELETE'])(delete_profile)