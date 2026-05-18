"""
app/models/user.py — User model with email verification fields.
"""
import secrets
from datetime import datetime, timedelta
from app.extensions import db


class User(db.Model):
    __tablename__ = "users"

    id            = db.Column(db.Integer,     primary_key=True)
    health_id     = db.Column(db.String(20),  unique=True, nullable=False)
    name          = db.Column(db.String(120), nullable=False)
    email         = db.Column(db.String(180), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role          = db.Column(
        db.Enum("patient", "doctor", "admin", "responder", "hospital"),
        nullable=False, default="patient"
    )
    phone      = db.Column(db.String(20))
    dob        = db.Column(db.Date)
    gender     = db.Column(db.Enum("Male", "Female", "Other", "Prefer not to say"))
    address    = db.Column(db.Text)
    is_active  = db.Column(db.Boolean, nullable=False, default=True)

    # ── Email verification fields ─────────────────────────────────
    email_verified             = db.Column(db.Boolean,     nullable=False, default=False)
    email_verification_token   = db.Column(db.String(128), nullable=True,  unique=True)
    token_expiry               = db.Column(db.DateTime,    nullable=True)

    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    medical_data       = db.relationship("MedicalData",      back_populates="user", uselist=False, cascade="all, delete-orphan")
    emergency_contacts = db.relationship("EmergencyContact", back_populates="user", cascade="all, delete-orphan")
    notifications      = db.relationship("Notification",     back_populates="user", cascade="all, delete-orphan")

    # ── Token helpers ─────────────────────────────────────────────
    def generate_verification_token(self) -> str:
        """Generate a secure random token valid for 24 hours."""
        token = secrets.token_urlsafe(48)
        self.email_verification_token = token
        self.token_expiry = datetime.utcnow() + timedelta(hours=24)
        return token

    def verify_token(self, token: str) -> tuple:
        """
        Check token validity.
        Returns (ok: bool, reason: str)
        """
        if not self.email_verification_token:
            return False, "No verification token found."
        if self.email_verification_token != token:
            return False, "Invalid verification token."
        if self.token_expiry and datetime.utcnow() > self.token_expiry:
            return False, "Verification token has expired. Please request a new one."
        return True, "ok"

    def mark_verified(self):
        """Mark email as verified and clear token fields."""
        self.email_verified           = True
        self.email_verification_token = None
        self.token_expiry             = None

    def to_dict(self):
        return {
            "id":             self.id,
            "health_id":      self.health_id,
            "name":           self.name,
            "email":          self.email,
            "role":           self.role,
            "phone":          self.phone,
            "dob":            str(self.dob) if self.dob else None,
            "gender":         self.gender,
            "address":        self.address,
            "is_active":      self.is_active,
            "email_verified": self.email_verified,
            "joined_date":    str(self.created_at.date()) if self.created_at else None,
        }

    def __repr__(self):
        return f"<User {self.health_id} | {self.role}>"
