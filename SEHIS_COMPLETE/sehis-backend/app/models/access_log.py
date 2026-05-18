from datetime import datetime
from app.extensions import db


class EmergencyAccessLog(db.Model):
    __tablename__ = "emergency_access_log"

    id            = db.Column(db.Integer, primary_key=True)
    patient_id    = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    accessed_by   = db.Column(db.Integer, nullable=True)
    accessor_role = db.Column(db.String(20))
    access_method = db.Column(db.Enum("pin","qr_scan","admin"), default="pin")
    ip_address    = db.Column(db.String(45))
    accessed_at   = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "patient_id":    self.patient_id,
            "accessor_role": self.accessor_role,
            "access_method": self.access_method,
            "accessed_at":   str(self.accessed_at),
        }
