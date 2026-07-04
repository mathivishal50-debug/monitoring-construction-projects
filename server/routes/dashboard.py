from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required
from models.models import Project, Image, Progress
from sqlalchemy import func
from extensions import db

dashboard_bp = Blueprint("dashboard", __name__, url_prefix="/api/dashboard")


@dashboard_bp.route("/summary", methods=["GET"])
@jwt_required()
def summary():
    total_projects = Project.query.count()
    active_projects = Project.query.filter_by(status="ACTIVE").count()
    completed_projects = Project.query.filter_by(status="COMPLETED").count()
    delayed_projects = Project.query.filter_by(status="DELAYED").count()
    images_uploaded = Image.query.count()

    avg_progress = db.session.query(func.avg(Progress.progress_pct)).scalar()
    avg_confidence = db.session.query(func.avg(Progress.ai_confidence)).scalar()

    return jsonify({
        "total_projects": total_projects,
        "active_projects": active_projects,
        "completed_projects": completed_projects,
        "delayed_projects": delayed_projects,
        "images_uploaded": images_uploaded,
        "current_avg_progress_pct": round(float(avg_progress), 2) if avg_progress else 0,
        "ai_accuracy_proxy_pct": round(float(avg_confidence), 2) if avg_confidence else 0,
    }), 200
