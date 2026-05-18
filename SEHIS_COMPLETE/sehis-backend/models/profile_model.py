from app.extensions import db

class Profile(db.Model):
    __tablename__ = "profiles"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, nullable=False)
    blood_group = db.Column(db.String(10))
    allergies = db.Column(db.Text)
    diseases = db.Column(db.Text)
    medications = db.Column(db.Text)
    emergency_contact = db.Column(db.String(20))
    address = db.Column(db.Text)
    age = db.Column(db.Integer)
    gender = db.Column(db.String(10))