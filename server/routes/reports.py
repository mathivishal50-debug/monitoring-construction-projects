import os
from datetime import datetime
from flask import Blueprint, request, jsonify, current_app, send_file
from flask_jwt_extended import jwt_required, get_jwt_identity
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as RLImage
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

from extensions import db
from models.models import Project, Progress, Image, Report

reports_bp = Blueprint("reports", __name__, url_prefix="/api/reports")


def _build_pdf(project, progress_entries, images_by_id, output_path, remarks):
    doc = SimpleDocTemplate(output_path, pagesize=A4,
                             topMargin=2 * cm, bottomMargin=2 * cm)
    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("TitleStyle", parent=styles["Title"], fontSize=20)
    heading_style = styles["Heading2"]
    body_style = styles["BodyText"]

    story = []
    story.append(Paragraph("Construction Progress Report", title_style))
    story.append(Spacer(1, 0.5 * cm))
    story.append(Paragraph(f"Project: {project.name}", heading_style))
    story.append(Paragraph(f"Location: {project.location or 'N/A'}", body_style))
    story.append(Paragraph(f"Start Date: {project.start_date}", body_style))
    story.append(Paragraph(f"Deadline: {project.deadline}", body_style))
    story.append(Paragraph(f"Status: {project.status}", body_style))
    story.append(Spacer(1, 0.5 * cm))

    if progress_entries:
        current_pct = float(progress_entries[-1].progress_pct)
        story.append(Paragraph(f"Current Progress: {current_pct}%", heading_style))
        story.append(Spacer(1, 0.3 * cm))

        table_data = [["Date", "Progress %", "Change %", "AI Confidence %"]]
        for p in progress_entries:
            table_data.append([
                p.evaluated_at.strftime("%Y-%m-%d"),
                f"{float(p.progress_pct)}%",
                f"{float(p.change_pct) if p.change_pct is not None else 0}%",
                f"{float(p.ai_confidence) if p.ai_confidence is not None else 0}%",
            ])

        tbl = Table(table_data, hAlign="LEFT")
        tbl.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#1f2937")),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.whitesmoke, colors.white]),
        ]))
        story.append(tbl)
        story.append(Spacer(1, 0.5 * cm))

        # Include latest diff image if available
        latest = progress_entries[-1]
        if latest.diff_image_path and os.path.exists(latest.diff_image_path):
            story.append(Paragraph("Latest Progress Comparison (AI-highlighted changes)",
                                    heading_style))
            story.append(RLImage(latest.diff_image_path, width=14 * cm, height=9 * cm))
            story.append(Spacer(1, 0.5 * cm))
    else:
        story.append(Paragraph("No progress data recorded yet.", body_style))

    story.append(Paragraph("Remarks", heading_style))
    story.append(Paragraph(remarks or "No remarks provided.", body_style))

    doc.build(story)


@reports_bp.route("/generate/<int:project_id>", methods=["POST"])
@jwt_required()
def generate_report(project_id):
    project = Project.query.get_or_404(project_id)
    data = request.get_json(silent=True) or {}
    remarks = data.get("remarks", "")

    progress_entries = (
        Progress.query.filter_by(project_id=project_id)
        .order_by(Progress.evaluated_at.asc())
        .all()
    )
    images = {i.image_id: i for i in Image.query.filter_by(project_id=project_id).all()}

    report_dir = current_app.config["REPORT_FOLDER"]
    os.makedirs(report_dir, exist_ok=True)
    filename = f"report_{project_id}_{datetime.utcnow().strftime('%Y%m%d%H%M%S')}.pdf"
    output_path = os.path.join(report_dir, filename)

    _build_pdf(project, progress_entries, images, output_path, remarks)

    user_id = get_jwt_identity()
    summary_pct = float(progress_entries[-1].progress_pct) if progress_entries else 0
    report = Report(
        project_id=project_id,
        generated_by=int(user_id),
        file_path=output_path,
        summary=f"Progress at generation time: {summary_pct}%",
    )
    db.session.add(report)
    db.session.commit()

    return jsonify(report.to_dict()), 201


@reports_bp.route("/<int:report_id>/download", methods=["GET"])
@jwt_required()
def download_report(report_id):
    report = Report.query.get_or_404(report_id)
    if not os.path.exists(report.file_path):
        return jsonify({"error": "Report file missing on server"}), 404
    return send_file(report.file_path, as_attachment=True)


@reports_bp.route("/project/<int:project_id>", methods=["GET"])
@jwt_required()
def list_reports(project_id):
    reports = Report.query.filter_by(project_id=project_id).order_by(
        Report.created_at.desc()
    ).all()
    return jsonify([r.to_dict() for r in reports]), 200
