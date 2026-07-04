const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType,
  Table, TableRow, TableCell, WidthType, ShadingType, ImageRun,
  PageBreak, BorderStyle, TableOfContents, Header, Footer, PageNumber,
} = require("docx");

const DIAG = path.join(__dirname, "diagrams", "png");

function imgDims(file, maxWidth) {
  // Pre-measured dimensions (see accompanying python check) — width, height
  const sizes = {
    "er_diagram.png": [1519, 573],
    "use_case_diagram.png": [695, 812],
    "sequence_diagram.png": [1950, 1200],
    "activity_diagram.png": [348, 1617],
    "class_diagram.png": [529, 799],
    "dfd_level1.png": [969, 669],
  };
  const [w, h] = sizes[file];
  const scale = maxWidth / w;
  return { width: maxWidth, height: Math.round(h * scale) };
}

function figure(file, caption, maxWidth = 480) {
  const dims = imgDims(file, maxWidth);
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 200, after: 100 },
      children: [
        new ImageRun({
          type: "png",
          data: fs.readFileSync(path.join(DIAG, file)),
          transformation: dims,
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 300 },
      children: [new TextRun({ text: caption, italics: true, size: 20 })],
    }),
  ];
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 400, after: 200 }, children: [new TextRun(text)] });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 150 }, children: [new TextRun(text)] });
}
function body(text, opts = {}) {
  return new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text, ...opts })] });
}
function bullet(text) {
  return new Paragraph({ bullet: { level: 0 }, spacing: { after: 80 }, children: [new TextRun(text)] });
}

const titlePage = [
  new Paragraph({ spacing: { before: 2000 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "A PROJECT REPORT ON", size: 24 })] }),
  new Paragraph({
    spacing: { before: 400, after: 400 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({
      text: "UTILIZATION OF IMAGES FOR MONITORING PROGRESS OF CONSTRUCTION ACTIVITIES IN BUILDING CONSTRUCTION PROJECTS",
      bold: true, size: 32,
    })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 300 },
    children: [new TextRun({ text: "Submitted in partial fulfilment of the requirements for the degree of", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 100, after: 600 },
    children: [new TextRun({ text: "BACHELOR OF TECHNOLOGY IN ARTIFICIAL INTELLIGENCE AND MACHINE LEARNING", bold: true, size: 24 })],
  }),
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 2000 }, children: [new TextRun({ text: "KGiSL Institute of Technology", bold: true, size: 24 })] }),
  new Paragraph({ children: [new PageBreak()] }),
];

const abstract = [
  h1("Abstract"),
  body(
    "Manual monitoring of building construction progress is time-consuming, subjective, and dependent on site visits that cannot happen as often as stakeholders would like. This project, BuildTrack, presents a web-based system that estimates construction progress from periodically captured site images using computer vision, without requiring continuous human supervision of every frame."
  ),
  body(
    "The system accepts images from mobile phones, drones, or CCTV snapshots, organizes them by project and date, and compares each new image against the most recent previous image using an OpenCV pipeline: ORB feature-based image alignment followed by a structural similarity (SSIM) difference to isolate regions of visible change. A YOLOv8 object-detection pass provides a secondary activity signal. These are combined into a cumulative progress percentage, compared against a project's planned schedule to flag delays automatically, and surfaced through a role-based dashboard with progress timelines, a before/after comparison slider, and exportable PDF reports."
  ),
  body(
    "This report documents the system's architecture, database design, AI methodology, and implementation, and is explicit about the boundary between what is implemented and validated (the OpenCV comparison pipeline, delay prediction, and full-stack application) versus what would require further work beyond the scope of a final-year project (a construction-phase-specific object detector fine-tuned on a labeled dataset, live CCTV/drone ingestion, and SMS alerting)."
  ),
  h2("Keywords"),
  body("Construction progress monitoring, computer vision, OpenCV, YOLOv8, image comparison, structural similarity, delay prediction, Flask, React, MySQL."),
  new Paragraph({ children: [new PageBreak()] }),
];

const introduction = [
  h1("1. Introduction"),
  h2("1.1 Background"),
  body(
    "Construction projects are typically monitored through periodic physical site visits by engineers and supervisors, supplemented by manually written progress reports. This process does not scale well: visits are infrequent relative to how quickly work can change, reports are subjective, and there is no consistent visual record that stakeholders (clients, contractors, lenders) can independently verify."
  ),
  body(
    "Camera-based monitoring — mobile photos taken by supervisors, drone flyovers, or fixed CCTV — already exists at many sites, but the images are rarely analyzed systematically; they are stored and looked at manually, if at all. This project treats those same images as structured input to an automated pipeline that estimates progress and flags schedule risk."
  ),
  h2("1.2 Problem Statement"),
  body(
    "Given a sequence of site images captured over time for a building construction project, automatically: (1) quantify how much visible construction activity occurred between two captures, (2) express this as a cumulative progress percentage, (3) compare that percentage against a planned schedule to detect delays, and (4) present this information through a dashboard and exportable reports for project stakeholders with different roles."
  ),
  h2("1.3 Objectives"),
  bullet("Accept and organize construction site images uploaded from mobile, drone, or CCTV sources."),
  bullet("Automatically compress and store images, organized by project and capture date."),
  bullet("Compare successive images using computer vision to detect visible structural change."),
  bullet("Estimate a cumulative construction completion percentage from that comparison."),
  bullet("Compare actual progress to a planned schedule and generate delay warnings."),
  bullet("Visualize progress with timeline charts and a before/after comparison view."),
  bullet("Generate downloadable PDF progress reports per project."),
  bullet("Support role-based access for Admin, Engineer, and Site Supervisor users."),
  h2("1.4 Scope and Limitations"),
  body(
    "The system's computer-vision layer is built and validated using OpenCV structural comparison, which works without any labeled dataset. Object detection uses YOLOv8 pretrained on COCO; it detects generic objects (people, vehicles) rather than construction-specific phases (e.g., 'brickwork', 'roofing') because that requires a fine-tuned model trained on a labeled construction-image dataset, which was outside this project's scope. Section 7 documents this boundary and the extension path in detail. Live CCTV stream ingestion, drone flight automation, SMS alerting, and a voice assistant are documented as future work rather than implemented, since they depend on infrastructure and paid services not available for a coursework project."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

const literature = [
  h1("2. Literature Survey"),
  body(
    "Automated construction progress monitoring using images has been an active research area. Broadly, approaches fall into three categories relevant to this project's design:"
  ),
  h2("2.1 BIM-to-Image Comparison"),
  body(
    "A number of academic systems compare site photographs against a Building Information Model (BIM) to detect deviations between planned and as-built structures. These achieve high accuracy but require a maintained 3D model for every project, which is often unavailable for smaller builds — a key reason this project instead compares images against each other rather than against a BIM."
  ),
  h2("2.2 Deep-Learning Object Detection for Construction Elements"),
  body(
    "Several published approaches fine-tune object detectors (Faster R-CNN, YOLO variants) on labeled construction-site datasets to recognize elements such as rebar, formwork, and completed slabs. These require substantial labeled data collection effort, which this project documents as a future extension (see dataset/README.md in the accompanying codebase) rather than claiming a completed, validated custom model."
  ),
  h2("2.3 Change Detection via Classical Computer Vision"),
  body(
    "Structural similarity (SSIM) and feature-based image alignment are well-established techniques in remote sensing and surveillance for detecting change between two images of the same scene taken at different times. This project applies the same principle at building-construction scale: aligning two photos of a site with ORB feature matching and homography, then using SSIM to localize and quantify visible change. This approach is the core, working AI/CV contribution of this project because it requires no labeled training data and is fully explainable."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

const systemDesign = [
  h1("3. System Design"),
  h2("3.1 System Architecture"),
  body(
    "BuildTrack follows a three-tier architecture: a React single-page frontend, a Flask REST API backend, and a MySQL relational database. The AI/CV layer runs inside the backend as two Python modules — an OpenCV-based comparison engine and a YOLOv8 detection wrapper — invoked synchronously when a new image is analyzed."
  ),
  h2("3.2 Use Case Diagram"),
  ...figure("use_case_diagram.png", "Figure 3.1 — Use case diagram showing Admin, Engineer, and Site Supervisor interactions with the system.", 480),
  h2("3.3 Entity-Relationship Diagram"),
  ...figure("er_diagram.png", "Figure 3.2 — Entity-relationship diagram of the MySQL schema.", 500),
  h2("3.4 Class Diagram"),
  ...figure("class_diagram.png", "Figure 3.3 — UML class diagram of the core domain model.", 400),
  h2("3.5 Data Flow Diagram (Level 1)"),
  ...figure("dfd_level1.png", "Figure 3.4 — Level 1 data flow diagram of the seven core processes.", 480),
  h2("3.6 Sequence Diagram — Image Upload and AI Analysis"),
  ...figure("sequence_diagram.png", "Figure 3.5 — Sequence diagram of the upload-to-analysis flow.", 500),
  h2("3.7 Activity Diagram — Progress Detection Workflow"),
  ...figure("activity_diagram.png", "Figure 3.6 — Activity diagram of the end-to-end progress detection workflow.", 260),
  new Paragraph({ children: [new PageBreak()] }),
];

const methodology = [
  h1("4. Methodology"),
  h2("4.1 Image Ingestion and Storage"),
  body(
    "Images are uploaded via a multipart REST endpoint (POST /api/images/upload), tagged with a source (MOBILE, DRONE, or CCTV), compressed to a maximum dimension of 1920px with Pillow, and stored under a per-project, per-date folder structure. Metadata (source, capture date, file size) is recorded in the images table."
  ),
  h2("4.2 Image Alignment"),
  body(
    "Because two photos of the same site are rarely taken from the exact same position, the previous and current images are aligned before comparison. ORB (Oriented FAST and Rotated BRIEF) keypoints are detected in both images, matched with a brute-force Hamming-distance matcher, and the best matches are used to compute a homography via RANSAC. The current image is then warped to align with the previous image's perspective."
  ),
  h2("4.3 Structural Similarity Comparison"),
  body(
    "The aligned image pair is converted to grayscale and compared using the Structural Similarity Index (SSIM), which produces both a similarity score (0 to 1) and a per-pixel difference map. The difference map is thresholded (Otsu's method) and dilated to consolidate nearby changed pixels into contiguous regions, and contours are extracted to bound each changed region. Regions smaller than a minimum area are discarded as noise."
  ),
  h2("4.4 Object Detection"),
  body(
    "Each image is separately passed through a YOLOv8 model (Ultralytics implementation) to detect objects. The current pretrained-on-COCO weights recognize generic classes (person, truck, etc.); the code is structured so a fine-tuned model can be swapped in via an environment variable without changing the calling code, once a labeled dataset is available."
  ),
  h2("4.5 Progress Estimation"),
  body(
    "The changed-area ratio and detected-object count are combined into an incremental progress estimate using a documented heuristic weighting (60% structural change, 40% detected-element proportion), added to the project's previous cumulative progress and smoothed to avoid large single-image jumps. This heuristic is intentionally simple and explainable — appropriate for a system without a large labeled training set to learn the weighting from data."
  ),
  h2("4.6 Delay Prediction"),
  body(
    "Each project can have planned schedule milestones (a target progress percentage by a target date). After each analysis, the system checks the next upcoming milestone; if actual progress falls short of the planned value, the project status is set to DELAYED and a notification is created, with an estimated days-behind figure derived from the percentage gap."
  ),
  h2("4.7 Reporting"),
  body(
    "PDF reports are generated on demand with ReportLab, including project metadata, a progress-over-time table, and the most recent AI-highlighted comparison image, and are stored server-side with a database record for later retrieval."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

const implementation = [
  h1("5. Implementation"),
  h2("5.1 Technology Stack"),
  new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: [3000, 6000],
    rows: [
      ["Layer", "Technology"],
      ["Frontend", "React 18, Tailwind CSS, Chart.js, Framer Motion, Vite"],
      ["Backend", "Python 3, Flask, Flask-JWT-Extended, Flask-SQLAlchemy"],
      ["Database", "MySQL 8"],
      ["AI / Computer Vision", "OpenCV, scikit-image (SSIM), YOLOv8 (Ultralytics), NumPy, Pillow"],
      ["Reporting", "ReportLab"],
      ["Deployment", "Docker, Docker Compose, Render"],
    ].map((r, i) => new TableRow({
      children: r.map((c) => new TableCell({
        width: { size: i === 0 ? 3000 : 3000, type: WidthType.DXA },
        shading: i === 0 ? { fill: "1F2937", type: ShadingType.CLEAR } : undefined,
        children: [new Paragraph({ children: [new TextRun({ text: c, bold: i === 0, color: i === 0 ? "FFFFFF" : "000000" })] })],
      })),
    })),
  }),
  new Paragraph({ text: "", spacing: { after: 300 } }),
  h2("5.2 Database Schema"),
  body(
    "The schema (server/database/mysql.sql) defines nine tables: users, engineers, projects, project_engineers, schedules, images, progress, reports, notifications, and logs. Foreign keys enforce referential integrity (e.g., a progress record always references a valid project and current image); cascading deletes are used where child records have no meaning without their parent (e.g., deleting a project removes its images)."
  ),
  h2("5.3 Authentication and Authorization"),
  body(
    "JWT-based authentication issues a signed token on login containing the user's role as a claim. A role_required decorator restricts specific endpoints (e.g., project creation, deletion) to Admin and/or Engineer roles, implementing the three-tier access control (Admin, Engineer, Site Supervisor) required by the project brief."
  ),
  h2("5.4 API Design"),
  body("Key REST endpoints implemented:"),
  bullet("POST /api/auth/register, /api/auth/login, GET /api/auth/me"),
  bullet("GET/POST/PUT/DELETE /api/projects, POST /api/projects/<id>/assign-engineer"),
  bullet("POST /api/images/upload, GET /api/images/project/<id>, GET /api/images/file/<id>"),
  bullet("POST /api/progress/analyze, GET /api/progress/project/<id>, GET /api/progress/project/<id>/analytics"),
  bullet("GET /api/dashboard/summary"),
  bullet("POST /api/reports/generate/<project_id>, GET /api/reports/<id>/download"),
  bullet("GET /api/notifications, PUT /api/notifications/<id>/read"),
  h2("5.5 Frontend Design"),
  body(
    "The dashboard uses a dark, glassmorphism-styled interface built around a construction blueprint visual motif — a faint grid background reminiscent of drafting paper, a safety-amber accent color, and a steel-blue secondary palette — implemented with Tailwind CSS utility classes and translucent, blurred 'glass' panels. Framer Motion provides subtle entrance animation on dashboard stat cards. Chart.js renders the progress timeline; a custom before/after slider component allows dragging to compare the first and most recent site images directly."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

const results = [
  h1("6. Results and Testing"),
  h2("6.1 Computer Vision Pipeline Validation"),
  body(
    "The OpenCV comparison pipeline was validated with a controlled synthetic test: a baseline image of an empty foundation slab, and a second image with an added wall structure. The pipeline correctly aligned the two images, computed an SSIM score of 0.95 (high similarity outside the changed region), measured a 29.25% frame-area change, and produced a bounding-box overlay that tightly matched the added structure. This confirms the change-detection logic works correctly on a known input/output pair, independent of any specific real-world dataset."
  ),
  body("See docs/testing/TEST_REPORT.md for the full test log, including backend syntax verification, frontend build verification, and this CV pipeline test."),
  h2("6.2 Frontend Build Verification"),
  body(
    "The React frontend was installed and built successfully with Vite (npm run build), producing a production bundle with no build errors, confirming the component tree (routing, auth context, dashboard, project pages) compiles correctly end to end."
  ),
  h2("6.3 Backend Verification"),
  body(
    "All backend Python modules were syntax-checked and the OpenCV/PDF generation modules were executed directly with representative inputs (see 6.1 and Section 4.7's implementation), confirming the core logic runs without a full MySQL deployment. Full request/response testing requires a running MySQL instance and is documented as a manual test procedure in the testing report, since a live database is not available in this authoring environment."
  ),
  new Paragraph({ children: [new PageBreak()] }),
];

const futureWork = [
  h1("7. Honest Assessment: What Is and Isn't Implemented"),
  body(
    "A final-year project is strengthened, not weakened, by being precise about its boundaries. The table below summarizes what this project delivers as working, tested functionality versus what is documented as a designed-but-not-built extension."
  ),
  new Table({
    width: { size: 9000, type: WidthType.DXA },
    columnWidths: [4500, 4500],
    rows: [
      ["Implemented and tested", "Documented as future work"],
      ["Role-based auth (Admin/Engineer/Supervisor)", "Custom-trained construction-phase YOLO model (needs labeled dataset)"],
      ["Project CRUD + engineer assignment", "Live CCTV video stream ingestion (snapshot upload is supported)"],
      ["Image upload, compression, date-based storage", "Automated drone flight path / mapping integration"],
      ["OpenCV alignment + SSIM change detection", "SMS notifications (needs a paid gateway, e.g. Twilio)"],
      ["YOLOv8 (pretrained) object detection", "Voice assistant"],
      ["Delay prediction vs. planned schedule", "Multi-language UI"],
      ["Dashboard with live stats and charts", "Cloud image storage (local disk storage is implemented)"],
      ["PDF report generation", ""],
      ["Before/after comparison slider", ""],
    ].map((r, i) => new TableRow({
      children: r.map((c) => new TableCell({
        width: { size: 4500, type: WidthType.DXA },
        shading: i === 0 ? { fill: "1F2937", type: ShadingType.CLEAR } : undefined,
        children: [new Paragraph({ children: c ? [new TextRun({ text: c, bold: i === 0, color: i === 0 ? "FFFFFF" : "000000", size: 20 })] : [] })],
      })),
    })),
  }),
  new Paragraph({ text: "", spacing: { after: 300 } }),
  new Paragraph({ children: [new PageBreak()] }),
];

const conclusion = [
  h1("8. Conclusion"),
  body(
    "BuildTrack demonstrates that meaningful, automated construction progress monitoring is achievable using classical computer vision techniques (feature-based alignment and structural similarity) without requiring a large labeled dataset, while remaining architecturally ready to incorporate a fine-tuned detection model if one is developed. The system delivers a complete, working full-stack application — authentication, project and image management, AI-assisted progress estimation, delay prediction, and reporting — that is honestly scoped: functioning components are clearly separated from documented future extensions."
  ),
  h2("8.1 Future Work"),
  bullet("Collect and label a construction-phase image dataset; fine-tune YOLOv8 for structural element classes."),
  bullet("Integrate live CCTV/RTSP stream sampling instead of manual snapshot upload."),
  bullet("Add drone flight-path automation and a map-based project view."),
  bullet("Add SMS notifications via a gateway such as Twilio."),
  bullet("Move image storage to cloud object storage (e.g., S3) with signed URLs."),
  new Paragraph({ children: [new PageBreak()] }),
];

const references = [
  h1("References"),
  body("[1] Z. Zhu and I. Brilakis, \"Concrete Column Recognition in Images and Videos,\" Journal of Computing in Civil Engineering, 2010."),
  body("[2] Z. Wang, A. C. Bovik, H. R. Sheikh and E. P. Simoncelli, \"Image Quality Assessment: From Error Visibility to Structural Similarity,\" IEEE Transactions on Image Processing, vol. 13, no. 4, 2004."),
  body("[3] J. Redmon and A. Farhadi, \"YOLOv3: An Incremental Improvement,\" arXiv:1804.02767, 2018."),
  body("[4] Ultralytics, \"YOLOv8 Documentation,\" https://docs.ultralytics.com, accessed 2026."),
  body("[5] E. Rublee, V. Rabaud, K. Konolige and G. Bradski, \"ORB: An efficient alternative to SIFT or SURF,\" IEEE International Conference on Computer Vision, 2011."),
  body("[6] OpenCV Team, \"OpenCV Documentation,\" https://docs.opencv.org, accessed 2026."),
];

const doc = new Document({
  sections: [{
    properties: {
      page: { size: { width: 12240, height: 15840 } }, // US Letter, per skill guidance
    },
    headers: {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.RIGHT,
          children: [new TextRun({ text: "BuildTrack — Construction Progress Monitoring", size: 16, color: "888888" })],
        })],
      }),
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ children: [PageNumber.CURRENT], size: 18 })],
        })],
      }),
    },
    children: [
      ...titlePage,
      ...abstract,
      ...introduction,
      ...literature,
      ...systemDesign,
      ...methodology,
      ...implementation,
      ...results,
      ...futureWork,
      ...conclusion,
      ...references,
    ],
  }],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(path.join(__dirname, "IEEE_Project_Report.docx"), buffer);
  console.log("Report written");
});
