import json
from datetime import datetime
from app.extensions import db


def _to_json(v):
    return json.dumps(v) if isinstance(v, list) else v

def _from_json(v):
    if v is None:
        return []
    try:
        return json.loads(v)
    except (TypeError, ValueError):
        return []


class MedicalData(db.Model):
    __tablename__ = "medical_data"

    id      = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id", ondelete="CASCADE"), unique=True, nullable=False)

    blood_group = db.Column(db.String(5))
    height_cm   = db.Column(db.Numeric(5, 1))
    weight_kg   = db.Column(db.Numeric(5, 1))

    # Stored as JSON strings
    _allergies           = db.Column("allergies",           db.Text)
    _chronic_diseases    = db.Column("chronic_diseases",    db.Text)
    _current_medications = db.Column("current_medications", db.Text)
    _past_surgeries      = db.Column("past_surgeries",      db.Text)
    _vaccinations        = db.Column("vaccinations",        db.Text)

    organ_donor        = db.Column(db.Boolean, default=False)
    smoking_status     = db.Column(db.Enum("Non-smoker","Occasional","Regular","Ex-smoker"), default="Non-smoker")
    alcohol_use        = db.Column(db.Enum("None","Occasional","Moderate","Regular"),        default="None")
    doctor_name        = db.Column(db.String(120))
    doctor_phone       = db.Column(db.String(20))
    hospital_name      = db.Column(db.String(180))
    insurance_provider = db.Column(db.String(120))
    policy_number      = db.Column(db.String(60))
    last_updated       = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = db.relationship("User", back_populates="medical_data")

    # List properties
    @property
    def allergies(self): return _from_json(self._allergies)
    @allergies.setter
    def allergies(self, v): self._allergies = _to_json(v)

    @property
    def chronic_diseases(self): return _from_json(self._chronic_diseases)
    @chronic_diseases.setter
    def chronic_diseases(self, v): self._chronic_diseases = _to_json(v)

    @property
    def current_medications(self): return _from_json(self._current_medications)
    @current_medications.setter
    def current_medications(self, v): self._current_medications = _to_json(v)

    @property
    def past_surgeries(self): return _from_json(self._past_surgeries)
    @past_surgeries.setter
    def past_surgeries(self, v): self._past_surgeries = _to_json(v)

    @property
    def vaccinations(self): return _from_json(self._vaccinations)
    @vaccinations.setter
    def vaccinations(self, v): self._vaccinations = _to_json(v)

    def to_dict(self):
        return {
            "bloodGroup":          self.blood_group,
            "height":              str(self.height_cm)  if self.height_cm  else None,
            "weight":              str(self.weight_kg)  if self.weight_kg  else None,
            "allergies":           self.allergies,
            "chronicDiseases":     self.chronic_diseases,
            "currentMedications":  self.current_medications,
            "pastSurgeries":       self.past_surgeries,
            "vaccinations":        self.vaccinations,
            "organDonor":          self.organ_donor,
            "smokingStatus":       self.smoking_status,
            "alcoholUse":          self.alcohol_use,
            "doctorName":          self.doctor_name,
            "doctorPhone":         self.doctor_phone,
            "hospitalName":        self.hospital_name,
            "insuranceProvider":   self.insurance_provider,
            "policyNumber":        self.policy_number,
            "lastUpdated":         str(self.last_updated.date()) if self.last_updated else None,
        }
