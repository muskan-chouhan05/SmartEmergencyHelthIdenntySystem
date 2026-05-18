from datetime import datetime
from app.extensions import db


class Notification(db.Model):
    __tablename__ = "notifications"

    id         = db.Column(db.Integer,  primary_key=True)
    user_id    = db.Column(db.Integer,  db.ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    type       = db.Column(db.Enum("alert","update","access","system"), default="system")
    title      = db.Column(db.String(180), nullable=False)
    body       = db.Column(db.Text)
    is_read    = db.Column(db.Boolean,  default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    user = db.relationship("User", back_populates="notifications")

    def to_dict(self):
        return {
            "id":    self.id,
            "type":  self.type,
            "title": self.title,
            "body":  self.body,
            "read":  self.is_read,
            "time":  str(self.created_at),
        }
