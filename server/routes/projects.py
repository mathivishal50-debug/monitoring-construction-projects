from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models.models import Project, ProjectEngineer, Engineer
from routes.auth import role_required

projects_bp = Blueprint("projects", __name__, url_prefix="/api/projects")


@projects_bp.route("", methods=["GET"])
@jwt_required()
def list_projects():
    status = request.args.get("status")
    query = Project.query
    if status:
        query = query.filter_by(status=status.upper())
    projects = query.order_by(Project.created_at.desc()).all()
    return jsonify([p.to_dict() for p in projects]), 200


@projects_bp.route("/<int:project_id>", methods=["GET"])
@jwt_required()
def get_project(project_id):
    project = Project.query.get_or_404(project_id)
    return jsonify(project.to_dict()), 200


@projects_bp.route("", methods=["POST"])
@role_required("ADMIN", "ENGINEER")
def create_project():
    data = request.get_json(force=True)
    required = ["name", "start_date", "deadline"]
    if not all(k in data for k in required):
        return jsonify({"error": f"Missing fields, required: {required}"}), 400

    user_id = get_jwt_identity()
    project = Project(
        name=data["name"],
        location=data.get("location"),
        description=data.get("description"),
        blueprint_path=data.get("blueprint_path"),
        start_date=datetime.strptime(data["start_date"], "%Y-%m-%d").date(),
        deadline=datetime.strptime(data["deadline"], "%Y-%m-%d").date(),
        created_by=int(user_id),
    )
    db.session.add(project)
    db.session.commit()
    return jsonify(project.to_dict()), 201


@projects_bp.route("/<int:project_id>", methods=["PUT"])
@role_required("ADMIN", "ENGINEER")
def update_project(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json(force=True)

    for field in ("name", "location", "description", "blueprint_path", "status"):
        if field in data:
            setattr(project, field, data[field])
    if "start_date" in data:
        project.start_date = datetime.strptime(data["start_date"], "%Y-%m-%d").date()
    if "deadline" in data:
        project.deadline = datetime.strptime(data["deadline"], "%Y-%m-%d").date()

    db.session.commit()
    return jsonify(project.to_dict()), 200


@projects_bp.route("/<int:project_id>", methods=["DELETE"])
@role_required("ADMIN")
def delete_project(project_id):
    project = Project.query.get_or_404(project_id)
    db.session.delete(project)
    db.session.commit()
    return jsonify({"message": "Project deleted"}), 200


@projects_bp.route("/<int:project_id>/assign-engineer", methods=["POST"])
@role_required("ADMIN", "ENGINEER")
def assign_engineer(project_id):
    Project.query.get_or_404(project_id)
    data = request.get_json(force=True)
    engineer_id = data.get("engineer_id")
    if not engineer_id:
        return jsonify({"error": "engineer_id required"}), 400

    Engineer.query.get_or_404(engineer_id)

    existing = ProjectEngineer.query.filter_by(
        project_id=project_id, engineer_id=engineer_id
    ).first()
    if existing:
        return jsonify({"message": "Already assigned"}), 200

    link = ProjectEngineer(project_id=project_id, engineer_id=engineer_id)
    db.session.add(link)
    db.session.commit()
    return jsonify({"message": "Engineer assigned"}), 201
