from functools import wraps
from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, jwt_required, get_jwt, get_jwt_identity
)
from extensions import db, bcrypt
from models.models import User, Log

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


def role_required(*allowed_roles):
    """Decorator to restrict a route to specific user roles."""
    def decorator(fn):
        @wraps(fn)
        @jwt_required()
        def wrapper(*args, **kwargs):
            claims = get_jwt()
            if claims.get("role") not in allowed_roles:
                return jsonify({"error": "Insufficient permissions"}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json(force=True)
    required = ["full_name", "email", "password", "role"]
    if not all(k in data for k in required):
        return jsonify({"error": f"Missing fields, required: {required}"}), 400

    if data["role"] not in ("ADMIN", "ENGINEER", "SUPERVISOR"):
        return jsonify({"error": "Invalid role"}), 400

    if User.query.filter_by(email=data["email"]).first():
        return jsonify({"error": "Email already registered"}), 409

    pw_hash = bcrypt.generate_password_hash(data["password"]).decode("utf-8")
    user = User(
        full_name=data["full_name"],
        email=data["email"],
        password_hash=pw_hash,
        role=data["role"],
        phone=data.get("phone"),
    )
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered", "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json(force=True)
    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"error": "Email and password required"}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not bcrypt.check_password_hash(user.password_hash, password):
        return jsonify({"error": "Invalid credentials"}), 401

    if not user.is_active:
        return jsonify({"error": "Account disabled"}), 403

    token = create_access_token(
        identity=str(user.user_id),
        additional_claims={"role": user.role, "full_name": user.full_name},
    )

    db.session.add(Log(user_id=user.user_id, action="LOGIN",
                        details=f"{user.role} logged in"))
    db.session.commit()

    return jsonify({"access_token": token, "user": user.to_dict()}), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user_id = get_jwt_identity()
    user = User.query.get(user_id)
    if not user:
        return jsonify({"error": "User not found"}), 404
    return jsonify(user.to_dict()), 200
