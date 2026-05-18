"""
app/models/__init__.py
Import all models here so SQLAlchemy sees every table
and Flask-Migrate can track them all.

Usage anywhere in the project:
    from app.models import User, MedicalData, EmergencyContact, Notification, EmergencyAccessLog
"""
from app.models.user        import User
from app.models.medical     import MedicalData
from app.models.contact     import EmergencyContact
from app.models.notification import Notification
from app.models.access_log  import EmergencyAccessLog
from app.models.emergency_case import EmergencyCase

__all__ = [
    "User",
    "MedicalData",
    "EmergencyContact",
    "Notification",
    "EmergencyAccessLog",
    "EmergencyCase",
]
