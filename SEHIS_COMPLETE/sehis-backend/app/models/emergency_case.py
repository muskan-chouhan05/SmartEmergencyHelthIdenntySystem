from datetime import datetime
from app.extensions import db


class EmergencyCase(db.Model):
    __tablename__ = "emergency_cases"

    id = db.Column(db.Integer, primary_key=True)

    patient_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False
    )

    responder_id = db.Column(
        db.Integer,
        db.ForeignKey("users.id"),
        nullable=True
    )

    status = db.Column(
        db.Enum(
            "pending",
            "accepted",
            "on_the_way",
            "resolved",
            "cancelled"
        ),
        default="pending"
    )

    latitude = db.Column(db.String(50))
    longitude = db.Column(db.String(50))

    emergency_type = db.Column(db.String(120))

    notes = db.Column(db.Text)

    created_at = db.Column(
        db.DateTime,
        default=datetime.utcnow
    )

    updated_at = db.Column(
        db.DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )

    def to_dict(self):
        return {
            "id": self.id,
            "patient_id": self.patient_id,
            "responder_id": self.responder_id,
            "status": self.status,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "emergency_type": self.emergency_type,
            "notes": self.notes,
            "created_at": str(self.created_at),
        }