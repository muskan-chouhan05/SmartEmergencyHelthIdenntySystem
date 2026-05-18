from datetime import datetime
from app.extensions import db


class EmergencyContact(db.Model):
    __tablename__ = "emergency_contacts"

    id           = db.Column(db.Integer,     primary_key=True)
    user_id      = db.Column(db.Integer,     db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    contact_name = db.Column(db.String(120), nullable=False)
    phone        = db.Column(db.String(20),  nullable=False)
    relationship = db.Column(db.String(60))
    is_primary   = db.Column(db.Boolean,     default=False)
    created_at   = db.Column(db.DateTime,    default=datetime.utcnow)

    user = db.relationship("User", back_populates="emergency_contacts")

    def to_dict(self):
        return {
            "id":           self.id,
            "contact_name": self.contact_name,
            "phone":        self.phone,
            "relationship": self.relationship,
            "is_primary":   self.is_primary,
        }
