"""
app/extensions.py

All Flask extensions are instantiated here.
"""

from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from flask_migrate import Migrate
from flask_mail import Mail
from flask_socketio import SocketIO

# =====================================================
# EXTENSIONS
# =====================================================

db = SQLAlchemy()

jwt = JWTManager()

migrate = Migrate()

mail = Mail()

# =====================================================
# SOCKET IO
# =====================================================

socketio = SocketIO(
    cors_allowed_origins="*",
    async_mode="eventlet"
)