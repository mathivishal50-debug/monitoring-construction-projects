import os
from datetime import timedelta

BASE_DIR = os.path.abspath(os.path.dirname(__file__))


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "change-me-in-production")

    # MySQL connection - set these via environment variables in real deployment
    DB_USER = os.environ.get("DB_USER", "root")
    DB_PASSWORD = os.environ.get("DB_PASSWORD", "password")
    DB_HOST = os.environ.get("DB_HOST", "localhost")
    DB_PORT = os.environ.get("DB_PORT", "3306")
    DB_NAME = os.environ.get("DB_NAME", "construction_monitoring")

    SQLALCHEMY_DATABASE_URI = (
        f"mysql+pymysql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "change-me-jwt-secret")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=8)

    UPLOAD_FOLDER = os.path.join(BASE_DIR, "uploads", "images")
    REPORT_FOLDER = os.path.join(BASE_DIR, "uploads", "reports")
    DIFF_FOLDER = os.path.join(BASE_DIR, "uploads", "diffs")
    MAX_CONTENT_LENGTH = 20 * 1024 * 1024  # 20 MB per upload
    ALLOWED_IMAGE_EXTENSIONS = {"png", "jpg", "jpeg", "webp"}

    # YOLOv8 pretrained weights (COCO). A custom construction-phase model
    # would replace this path once a labeled dataset is available.
    YOLO_WEIGHTS = os.environ.get("YOLO_WEIGHTS", "yolov8n.pt")
