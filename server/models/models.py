from datetime import datetime
from extensions import db


class User(db.Model):
    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), nullable=False, unique=True)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.Enum("ADMIN", "ENGINEER", "SUPERVISOR", name="user_role"),
                      nullable=False, default="SUPERVISOR")
    phone = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            "user_id": self.user_id,
            "full_name": self.full_name,
            "email": self.email,
            "role": self.role,
            "phone": self.phone,
            "is_active": self.is_active,
        }


class Engineer(db.Model):
    __tablename__ = "engineers"

    engineer_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    specialization = db.Column(db.String(120))
    license_no = db.Column(db.String(60))
    years_experience = db.Column(db.Integer, default=0)

    user = db.relationship("User")


class Project(db.Model):
    __tablename__ = "projects"

    project_id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    location = db.Column(db.String(255))
    description = db.Column(db.Text)
    blueprint_path = db.Column(db.String(255))
    start_date = db.Column(db.Date, nullable=False)
    deadline = db.Column(db.Date, nullable=False)
    status = db.Column(
        db.Enum("ACTIVE", "COMPLETED", "DELAYED", "ON_HOLD", name="project_status"),
        default="ACTIVE",
    )
    created_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    images = db.relationship("Image", backref="project", cascade="all, delete-orphan")
    progress_entries = db.relationship("Progress", backref="project", cascade="all, delete-orphan")
    schedules = db.relationship("Schedule", backref="project", cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "project_id": self.project_id,
            "name": self.name,
            "location": self.location,
            "description": self.description,
            "blueprint_path": self.blueprint_path,
            "start_date": self.start_date.isoformat() if self.start_date else None,
            "deadline": self.deadline.isoformat() if self.deadline else None,
            "status": self.status,
            "created_by": self.created_by,
        }


class ProjectEngineer(db.Model):
    __tablename__ = "project_engineers"

    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"), primary_key=True)
    engineer_id = db.Column(db.Integer, db.ForeignKey("engineers.engineer_id"), primary_key=True)
    assigned_at = db.Column(db.DateTime, default=datetime.utcnow)


class Schedule(db.Model):
    __tablename__ = "schedules"

    schedule_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"), nullable=False)
    milestone_name = db.Column(db.String(150), nullable=False)
    planned_date = db.Column(db.Date, nullable=False)
    planned_progress_pct = db.Column(db.Numeric(5, 2), nullable=False)


class Image(db.Model):
    __tablename__ = "images"

    image_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"), nullable=False)
    uploaded_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    source = db.Column(db.Enum("MOBILE", "DRONE", "CCTV", name="image_source"), default="MOBILE")
    file_path = db.Column(db.String(255), nullable=False)
    thumbnail_path = db.Column(db.String(255))
    captured_date = db.Column(db.Date, nullable=False)
    file_size_kb = db.Column(db.Integer)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "image_id": self.image_id,
            "project_id": self.project_id,
            "source": self.source,
            "file_path": self.file_path,
            "thumbnail_path": self.thumbnail_path,
            "captured_date": self.captured_date.isoformat() if self.captured_date else None,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Progress(db.Model):
    __tablename__ = "progress"

    progress_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"), nullable=False)
    current_image_id = db.Column(db.Integer, db.ForeignKey("images.image_id"), nullable=False)
    previous_image_id = db.Column(db.Integer, db.ForeignKey("images.image_id"))
    progress_pct = db.Column(db.Numeric(5, 2), nullable=False)
    change_pct = db.Column(db.Numeric(5, 2))
    detected_elements = db.Column(db.JSON)
    diff_image_path = db.Column(db.String(255))
    ai_confidence = db.Column(db.Numeric(5, 2))
    evaluated_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "progress_id": self.progress_id,
            "project_id": self.project_id,
            "current_image_id": self.current_image_id,
            "previous_image_id": self.previous_image_id,
            "progress_pct": float(self.progress_pct) if self.progress_pct is not None else None,
            "change_pct": float(self.change_pct) if self.change_pct is not None else None,
            "detected_elements": self.detected_elements,
            "diff_image_path": self.diff_image_path,
            "ai_confidence": float(self.ai_confidence) if self.ai_confidence is not None else None,
            "evaluated_at": self.evaluated_at.isoformat() if self.evaluated_at else None,
        }


class Report(db.Model):
    __tablename__ = "reports"

    report_id = db.Column(db.Integer, primary_key=True)
    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"), nullable=False)
    generated_by = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    file_path = db.Column(db.String(255), nullable=False)
    summary = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "report_id": self.report_id,
            "project_id": self.project_id,
            "file_path": self.file_path,
            "summary": self.summary,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Notification(db.Model):
    __tablename__ = "notifications"

    notification_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable=False)
    project_id = db.Column(db.Integer, db.ForeignKey("projects.project_id"))
    type = db.Column(
        db.Enum("DELAY", "PROGRESS_UPDATE", "DEADLINE_NEAR", "SYSTEM", name="notif_type"),
        nullable=False,
    )
    message = db.Column(db.String(500), nullable=False)
    is_read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "notification_id": self.notification_id,
            "user_id": self.user_id,
            "project_id": self.project_id,
            "type": self.type,
            "message": self.message,
            "is_read": self.is_read,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }


class Log(db.Model):
    __tablename__ = "logs"

    log_id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"))
    action = db.Column(db.String(255), nullable=False)
    details = db.Column(db.Text)
    ip_address = db.Column(db.String(45))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
