import os
import sys
from datetime import date
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required
from extensions import db
from models.models import Image, Progress, Project, Schedule, Notification

sys.path.append(os.path.join(os.path.dirname(__file__), "..", "AI", "OpenCV"))
sys.path.append(os.path.join(os.path.dirname(__file__), "..", "AI", "YOLO"))
from progress_compare import compare_images, estimate_progress_pct  # noqa: E402
from detect import detect_elements  # noqa: E402

progress_bp = Blueprint("progress", __name__, url_prefix="/api/progress")


@progress_bp.route("/analyze", methods=["POST"])
@jwt_required()
def analyze_progress():
    """
    Trigger AI analysis comparing a newly uploaded image against the
    most recent previous image for the same project.
    Body: { "current_image_id": int }
    """
    data = request.get_json(force=True)
    current_image_id = data.get("current_image_id")
    if not current_image_id:
        return jsonify({"error": "current_image_id required"}), 400

    current_image = Image.query.get_or_404(current_image_id)
    project_id = current_image.project_id

    previous_image = (
        Image.query.filter(
            Image.project_id == project_id,
            Image.image_id != current_image_id,
            Image.captured_date <= current_image.captured_date,
        )
        .order_by(Image.captured_date.desc(), Image.image_id.desc())
        .first()
    )

    last_progress = (
        Progress.query.filter_by(project_id=project_id)
        .order_by(Progress.evaluated_at.desc())
        .first()
    )
    previous_pct = float(last_progress.progress_pct) if last_progress else 0.0

    detection = detect_elements(current_image.file_path)

    if previous_image is None:
        # First image for the project - baseline only, no comparison possible
        progress_entry = Progress(
            project_id=project_id,
            current_image_id=current_image_id,
            previous_image_id=None,
            progress_pct=5.0,  # nominal baseline once site work is visible
            change_pct=0.0,
            detected_elements=detection["elements"],
            diff_image_path=None,
            ai_confidence=50.0,
        )
        db.session.add(progress_entry)
        db.session.commit()
        return jsonify(progress_entry.to_dict()), 201

    diff_dir = current_app.config["DIFF_FOLDER"]
    os.makedirs(diff_dir, exist_ok=True)
    diff_path = os.path.join(diff_dir, f"diff_{previous_image.image_id}_{current_image_id}.jpg")

    cv_result = compare_images(previous_image.file_path, current_image.file_path, diff_path)

    new_pct = estimate_progress_pct(
        change_pct=cv_result["change_pct"],
        previous_progress_pct=previous_pct,
        detected_element_count=detection["count"],
    )

    progress_entry = Progress(
        project_id=project_id,
        current_image_id=current_image_id,
        previous_image_id=previous_image.image_id,
        progress_pct=new_pct,
        change_pct=cv_result["change_pct"],
        detected_elements=detection["elements"],
        diff_image_path=cv_result["diff_image_path"],
        ai_confidence=round(cv_result["ssim_score"] * 100, 2),
    )
    db.session.add(progress_entry)

    # --- Delay prediction against schedule ---
    upcoming_milestone = (
        Schedule.query.filter(
            Schedule.project_id == project_id, Schedule.planned_date >= date.today()
        )
        .order_by(Schedule.planned_date.asc())
        .first()
    )
    if upcoming_milestone and new_pct < float(upcoming_milestone.planned_progress_pct):
        gap = float(upcoming_milestone.planned_progress_pct) - new_pct
        days_behind = max(int(gap * 0.7), 1)  # heuristic: ~0.7 days per % gap
        project = Project.query.get(project_id)
        project.status = "DELAYED"
        db.session.add(
            Notification(
                user_id=project.created_by,
                project_id=project_id,
                type="DELAY",
                message=(
                    f"Project '{project.name}' is behind schedule by "
                    f"~{days_behind} day(s). Actual progress {new_pct}% vs "
                    f"planned {upcoming_milestone.planned_progress_pct}%."
                ),
            )
        )

    db.session.commit()
    return jsonify(progress_entry.to_dict()), 201


@progress_bp.route("/project/<int:project_id>", methods=["GET"])
@jwt_required()
def get_project_progress(project_id):
    Project.query.get_or_404(project_id)
    entries = (
        Progress.query.filter_by(project_id=project_id)
        .order_by(Progress.evaluated_at.asc())
        .all()
    )
    return jsonify([e.to_dict() for e in entries]), 200


@progress_bp.route("/project/<int:project_id>/analytics", methods=["GET"])
@jwt_required()
def get_project_analytics(project_id):
    project = Project.query.get_or_404(project_id)
    entries = (
        Progress.query.filter_by(project_id=project_id)
        .order_by(Progress.evaluated_at.asc())
        .all()
    )
    if not entries:
        return jsonify({
            "current_progress_pct": 0,
            "construction_speed_pct_per_day": 0,
            "remaining_work_pct": 100,
            "estimated_completion_date": None,
        }), 200

    current_pct = float(entries[-1].progress_pct)
    days_elapsed = max((entries[-1].evaluated_at.date() - entries[0].evaluated_at.date()).days, 1)
    speed = round((current_pct - float(entries[0].progress_pct)) / days_elapsed, 3)

    remaining = round(100 - current_pct, 2)
    if speed > 0:
        days_remaining = int(remaining / speed)
        est_completion = date.today().toordinal() + days_remaining
        from datetime import date as date_cls
        est_completion_date = date_cls.fromordinal(est_completion).isoformat()
    else:
        est_completion_date = None

    return jsonify({
        "current_progress_pct": current_pct,
        "construction_speed_pct_per_day": speed,
        "remaining_work_pct": remaining,
        "estimated_completion_date": est_completion_date,
        "deadline": project.deadline.isoformat(),
    }), 200
