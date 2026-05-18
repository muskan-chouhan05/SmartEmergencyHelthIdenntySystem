"""
app/__init__.py — Application factory.
"""

import os

from flask import Flask
from flask_cors import CORS
from urllib.parse import quote_plus

from app.extensions import (
    db,
    jwt,
    migrate,
    mail,
    socketio
)


def create_app():

    app = Flask(__name__)

    # =====================================================
    # DATABASE
    # =====================================================

    db_pass = os.getenv("DB_PASSWORD", "")

    app.config["SQLALCHEMY_DATABASE_URI"] = (
        f"mysql+pymysql://{os.getenv('DB_USER', 'root')}:{quote_plus(db_pass)}"
        f"@{os.getenv('DB_HOST', 'localhost')}:{os.getenv('DB_PORT', '3306')}"
        f"/{os.getenv('DB_NAME', 'sehis_db')}?charset=utf8mb4"
    )

    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

    app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {
        "pool_pre_ping": True,
        "pool_recycle": 280,
    }

    # =====================================================
    # JWT
    # =====================================================

    app.config["SECRET_KEY"] = os.getenv(
        "SECRET_KEY",
        "dev-secret"
    )

    app.config["JWT_SECRET_KEY"] = os.getenv(
        "JWT_SECRET_KEY",
        "dev-jwt"
    )

    app.config["JWT_ACCESS_TOKEN_EXPIRES"] = False

    # =====================================================
    # MAIL
    # =====================================================

    app.config["MAIL_SERVER"] = os.getenv(
        "MAIL_SERVER",
        "smtp.gmail.com"
    )

    app.config["MAIL_PORT"] = int(
        os.getenv("MAIL_PORT", "587")
    )

    app.config["MAIL_USE_TLS"] = (
        os.getenv("MAIL_USE_TLS", "True") == "True"
    )

    app.config["MAIL_USE_SSL"] = False

    app.config["MAIL_USERNAME"] = os.getenv(
        "MAIL_USERNAME",
        ""
    )

    app.config["MAIL_PASSWORD"] = os.getenv(
        "MAIL_PASSWORD",
        ""
    )

    app.config["MAIL_DEFAULT_SENDER"] = os.getenv(
        "MAIL_DEFAULT_SENDER",
        ""
    )

    app.config["MAIL_SUPPRESS_SEND"] = not bool(
        os.getenv("MAIL_USERNAME", "")
    )

    # =====================================================
    # INIT EXTENSIONS
    # =====================================================

    db.init_app(app)

    jwt.init_app(app)

    migrate.init_app(app, db)

    mail.init_app(app)

    socketio.init_app(
        app,
        cors_allowed_origins="*"
    )

    CORS(app)

    # =====================================================
    # IMPORT MODELS
    # =====================================================

    with app.app_context():

        from app.models import (
            User,
            MedicalData,
            EmergencyContact,
            Notification,
            EmergencyAccessLog,
            EmergencyCase
        )

    # =====================================================
    # BLUEPRINTS
    # =====================================================

    from app.routes.auth import auth_bp
    from app.routes.profile import profile_bp
    from app.routes.medical import medical_bp
    from app.routes.emergency import emergency_bp
    from app.routes.admin import admin_bp

    app.register_blueprint(
        auth_bp,
        url_prefix="/api/auth"
    )

    app.register_blueprint(
        profile_bp,
        url_prefix="/api/profile"
    )

    app.register_blueprint(
        medical_bp,
        url_prefix="/api/medical"
    )

    app.register_blueprint(
        emergency_bp,
        url_prefix="/api/emergency"
    )

    app.register_blueprint(
        admin_bp,
        url_prefix="/api/admin"
    )

    # =====================================================
    # HEALTH
    # =====================================================

    @app.route("/api/health")
    def health():

        return {
            "status": "ok",
            "message": "SEHIS API is running"
        }, 200

    return app