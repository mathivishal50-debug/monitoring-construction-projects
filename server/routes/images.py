import os
import uuid
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app, send_file, abort
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from PIL import Image as PILImage
from extensions import db
from models.models import Image, Project

images_bp = Blueprint("images", __name__, url_prefix="/api/images")


@images_bp.route("/file/<int:image_id>", methods=["GET"])
def serve_image(image_id):
    """
    Serve the actual stored image file for previews (thumbnails, sliders).

    NOTE: intentionally not behind @jwt_required — browser <img> tags
    cannot attach an Authorization header. For a production deployment,
    swap this for signed, time-limited URLs (e.g. via cloud storage
    pre-signed URLs) rather than an open-by-ID route.
    """
    image = Image.query.get_or_404(image_id)
    if not os.path.exists(image.file_path):
        abort(404)
    return send_file(image.file_path)


def _allowed_file(filename):
    ext = filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    return ext in current_app.config["ALLOWED_IMAGE_EXTENSIONS"]


def _compress_and_save(file_storage, dest_dir, max_dimension=1920, quality=80):
    """Compress the uploaded image and save it, organized by date sub-folder."""
    os.makedirs(dest_dir, exist_ok=True)
    ext = file_storage.filename.rsplit(".", 1)[-1].lower()
    unique_name = f"{uuid.uuid4().hex}.{ext if ext != 'png' else 'png'}"
    full_path = os.path.join(dest_dir, unique_name)

    img = PILImage.open(file_storage.stream)
    img = img.convert("RGB") if img.mode != "RGB" else img

    if max(img.size) > max_dimension:
        img.thumbnail((max_dimension, max_dimension))

    save_kwargs = {"quality": quality, "optimize": True} if ext in ("jpg", "jpeg") else {}
    img.save(full_path, **save_kwargs)

    size_kb = os.path.getsize(full_path) // 1024
    return full_path, size_kb


@images_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_image():
    if "file" not in request.files:
        return jsonify({"error": "No file part"}), 400

    file = request.files["file"]
    project_id = request.form.get("project_id")
    source = request.form.get("source", "MOBILE").upper()
    captured_date = request.form.get("captured_date")

    if not project_id:
        return jsonify({"error": "project_id required"}), 400
    if file.filename == "" or not _allowed_file(file.filename):
        return jsonify({"error": "Invalid or missing image file"}), 400
    if source not in ("MOBILE", "DRONE", "CCTV"):
        return jsonify({"error": "Invalid source"}), 400

    Project.query.get_or_404(project_id)

    captured = (
        datetime.strptime(captured_date, "%Y-%m-%d").date()
        if captured_date else datetime.utcnow().date()
    )

    # Organize storage: uploads/images/<project_id>/<YYYY-MM-DD>/
    dest_dir = os.path.join(
        current_app.config["UPLOAD_FOLDER"], str(project_id), captured.isoformat()
    )
    file_path, size_kb = _compress_and_save(file, dest_dir)

    user_id = get_jwt_identity()
    image = Image(
        project_id=project_id,
        uploaded_by=int(user_id),
        source=source,
        file_path=file_path,
        captured_date=captured,
        file_size_kb=size_kb,
    )
    db.session.add(image)
    db.session.commit()

    return jsonify(image.to_dict()), 201


@images_bp.route("/project/<int:project_id>", methods=["GET"])
@jwt_required()
def list_project_images(project_id):
    Project.query.get_or_404(project_id)
    images = (
        Image.query.filter_by(project_id=project_id)
        .order_by(Image.captured_date.asc())
        .all()
    )
    return jsonify([i.to_dict() for i in images]), 200
