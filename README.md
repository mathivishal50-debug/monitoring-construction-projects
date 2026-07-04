# BuildTrack — Utilization of Images for Monitoring Progress of Construction Activities in Building Construction Projects

A final-year AI/ML + Civil Engineering project that monitors building construction progress using periodically captured site images (mobile, drone, or CCTV), computer vision-based comparison, and object detection.

## What this project actually does

- Upload site images per project, organized automatically by project and date
- Compare each new image against the most recent previous image using **OpenCV** (ORB feature alignment + SSIM structural difference) to detect changed regions
- Run **YOLOv8** object detection on each image for a secondary signal (currently pretrained on COCO — see [AI Model Notes](#ai-model-notes) below for what a custom-trained model would add)
- Estimate a cumulative progress percentage from the combined signals
- Compare actual progress against a planned schedule and flag delays automatically
- Visualize progress with a timeline chart, before/after slider, and a live dashboard
- Generate a downloadable PDF report per project with images, progress %, and a timeline table

## AI Model Notes

**Read this before presenting the project or answering viva questions about it.**

A model that reliably distinguishes "excavation" from "brickwork" from "roofing" in a photo requires a labeled dataset of construction images tagged by phase, and fine-tuning YOLOv8 (or a classifier) on that dataset. That dataset does not exist in this repository — building one requires either:
1. Manually labeling real construction-site photos across the 10 phase classes (see `dataset/README.md`), or
2. Using a public dataset if one can be sourced and its license permits reuse.

Until that fine-tuning is done, this project's AI layer uses two techniques that **do** work out of the box, without a custom dataset:
- **OpenCV structural comparison** (`server/AI/OpenCV/progress_compare.py`) — this is the real, working progress-detection engine. It aligns two photos of the same site and measures how much of the frame changed, which correlates with new construction activity.
- **YOLOv8 pretrained on COCO** (`server/AI/YOLO/detect.py`) — detects generic objects (people, vehicles) as a secondary activity signal. It does **not** currently detect "column" or "slab" as distinct classes.

This is an honest, defensible architecture for a final-year project: it's a working system today, with a clearly documented extension path (fine-tuning on a labeled dataset) rather than a fabricated claim of phase-classification accuracy it doesn't have.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS, Chart.js, Framer Motion |
| Backend | Python, Flask, REST API |
| Database | MySQL |
| AI / CV | OpenCV, YOLOv8 (Ultralytics), NumPy, Pillow, scikit-image |
| Auth | JWT (Flask-JWT-Extended) |
| Reports | ReportLab (PDF generation) |
| Deployment | Docker, Render |

## Folder Structure

```
Construction-Monitoring/
├── client/                  React frontend
│   └── src/
│       ├── components/      Reusable UI (StatCard, ImageUpload, ProgressChart, BeforeAfterSlider)
│       ├── pages/            Login, Dashboard, Projects, ProjectDetail
│       └── lib/               API client, auth context
├── server/                  Flask backend
│   ├── app.py                 App factory / entrypoint
│   ├── config.py
│   ├── extensions.py
│   ├── models/                SQLAlchemy models
│   ├── routes/                 auth, projects, images, progress, dashboard, reports, notifications
│   ├── AI/
│   │   ├── OpenCV/           progress_compare.py — real, working CV comparison engine
│   │   └── YOLO/               detect.py — YOLOv8 wrapper
│   └── database/mysql.sql   Full schema + seed
├── dataset/                  Dataset labeling guide (see dataset/README.md)
└── reports/                    Sample generated report output
```

## Quick Start

See [INSTALL.md](./INSTALL.md) for full setup steps. Summary:

```bash
# 1. Database
mysql -u root -p < server/database/mysql.sql

# 2. Backend
cd server
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
python app.py

# 3. Frontend
cd client
npm install
npm run dev
```

Visit `http://localhost:5173`.

## What's Implemented vs. Documented as Future Work

**Implemented and working:**
- Role-based auth (Admin / Engineer / Site Supervisor)
- Project CRUD + engineer assignment
- Image upload with automatic compression and date-based organization
- OpenCV-based progress comparison with visual diff overlay
- YOLOv8 pretrained object detection
- Delay prediction against a planned schedule
- Dashboard with live stats
- PDF report generation
- Notifications for delays

**Documented as future work (not built — would need infrastructure this project doesn't have):**
- Live CCTV stream ingestion (vs. uploaded CCTV snapshots, which *are* supported)
- Drone flight-path/map integration
- SMS notifications (email/dashboard notifications are implemented; SMS needs a paid gateway like Twilio)
- Voice assistant
- Multi-language UI
- Custom-trained construction-phase YOLO model (needs a labeled dataset — see AI Model Notes)

Presenting this honestly in a viva is stronger than claiming a fully custom-trained model that isn't actually there — see `docs/VIVA_QA.md`.

## License

Academic project — for coursework use.
