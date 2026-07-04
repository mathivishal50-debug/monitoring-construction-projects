# Viva Questions and Answers — BuildTrack

Organized by theme. Answers are written the way you should actually say them — direct, honest about what's built vs. planned, and ready for a follow-up question.

## System Overview

**Q: What problem does this project solve?**
A: Manual construction site monitoring relies on infrequent physical visits and subjective written reports. This system lets any uploaded site photo (from a phone, drone, or CCTV snapshot) be automatically compared against the previous photo to estimate how much construction progress happened, and flags it if the project is falling behind its planned schedule.

**Q: Why did you choose image comparison instead of a fully custom-trained deep learning model?**
A: A model that reliably classifies construction phases (excavation vs. brickwork vs. roofing) needs a labeled dataset of real construction images — that data collection and labeling effort is substantial and was out of scope for this project's timeline. Instead, I used OpenCV's structural similarity comparison, which works without any training data and is fully explainable: it aligns two photos and measures how much of the frame visibly changed. This is a real, working, tested pipeline rather than an unverified claim about a model I didn't actually train.

**Q: What would you need to add a custom-trained model?**
A: A labeled dataset — images tagged by construction phase, ideally 100–200+ images per class across the 10 phases (excavation, foundation, column, beam, slab, brickwork, plastering, painting, roofing, finishing), then fine-tuning YOLOv8 on that dataset. I documented the exact class list, label format, and training command in `dataset/README.md`. The detection code already reads a `YOLO_CUSTOM_WEIGHTS` environment variable so swapping in a fine-tuned model requires no code changes.

## Computer Vision / AI

**Q: Walk me through what happens when a new image is uploaded.**
A: The image is compressed and saved, organized by project and date. Then the system fetches the most recent previous image for that project, aligns the two using ORB feature matching and a homography transform (to correct for the camera not being in exactly the same position), computes a structural similarity (SSIM) map between them, thresholds that map to find regions of significant visible change, and draws bounding boxes around those regions. Separately, YOLOv8 runs object detection on the new image. Both signals feed into a progress percentage calculation.

**Q: What is SSIM and why use it instead of simple pixel subtraction?**
A: SSIM (Structural Similarity Index) compares local patterns of pixel intensity, contrast, and structure rather than raw pixel-by-pixel difference, so it's much more robust to small lighting changes and noise that would falsely trigger a naive pixel-difference approach. It outputs both a similarity score (0 to 1) and a full difference map, which I threshold to isolate real structural changes.

**Q: Why align the images first?**
A: Two photos of the same site taken on different days are almost never from the exact same camera position and angle. Without alignment, the comparison would pick up "changes" that are really just the camera having moved, not real construction activity. ORB feature matching finds common keypoints between the two images, and a homography warps the second image to match the first image's perspective before comparing.

**Q: How accurate is the progress percentage?**
A: I validated the pipeline's mechanics with a controlled synthetic test — a before/after pair with a known added structure — and it correctly measured a 29% frame change and drew an accurate bounding box. I have not validated numeric accuracy against real, ground-truth-labeled construction photos, because I don't have that data. The progress percentage formula is a documented, explainable heuristic (60% weight on visible change, 40% on detected-element count), not a value I'm claiming has been statistically validated for real-world accuracy — that would be the next step with real site data.

**Q: What does YOLOv8 actually detect right now?**
A: It's running the standard pretrained COCO weights, so it detects generic objects like people and vehicles — useful as an activity signal (e.g., workers/equipment present on site) but not construction-specific elements like "column" or "slab". I was upfront about this limitation rather than claiming detection accuracy I haven't achieved.

## Backend / Architecture

**Q: Why Flask instead of Django?**
A: Flask is lightweight and well-suited to a REST API backend without needing Django's built-in admin/ORM conventions I didn't need. Flask-SQLAlchemy gives me the ORM benefits, Flask-JWT-Extended handles auth, and the app stays easy to reason about as a set of blueprints (auth, projects, images, progress, dashboard, reports, notifications).

**Q: How does role-based access control work?**
A: On login, the JWT token is issued with the user's role embedded as a claim. A `role_required` decorator on protected routes checks that claim and returns 403 if the user's role isn't in the allowed list — for example, only Admins can delete a project, but Engineers and Supervisors can both view and upload images.

**Q: How is delay prediction implemented?**
A: Each project can have schedule milestones (a target progress percentage tied to a target date). After each progress analysis, the system checks the nearest upcoming milestone; if the freshly computed progress percentage is below the milestone's planned value, the project is marked DELAYED and a notification is created, with an estimated days-behind figure derived from the size of the gap.

**Q: Why store images on local disk instead of cloud storage?**
A: For a project-scale deployment, local disk storage (organized by project/date folders) is simpler to set up and demonstrate. I documented cloud storage (e.g., S3 with signed URLs) as the natural next step for a production deployment, since it would improve scalability and let me implement more secure, time-limited image URLs instead of an open-by-ID endpoint.

**Q: Your image-serving endpoint isn't behind authentication — isn't that a security issue?**
A: Yes, and I documented that tradeoff directly in the code. Browser `<img>` tags can't attach an Authorization header, so serving images behind a JWT-protected route isn't straightforward without extra work (signed URLs or a token-in-query-param scheme). For a coursework-scale deployment I left it as an open-by-ID route and noted in a comment that production deployment should use signed, time-limited URLs instead.

## Database

**Q: Why MySQL instead of PostgreSQL or MongoDB?**
A: The data is inherently relational — projects have images, images have progress records, progress records reference two images and a project, users have roles — so a relational schema with foreign keys enforces that structure. MySQL was specified in the project brief and is a standard choice for this kind of application.

**Q: Why is `detected_elements` stored as JSON rather than a separate table?**
A: The detected element counts per image (e.g., `{"person": 2, "truck": 1}`) are a variable-shaped dictionary that's always read and written as a whole alongside a single progress record — it doesn't need to be queried or joined independently, so a JSON column avoids an unnecessary extra table and join for data that's always used together.

## Testing / Validation

**Q: How did you test the AI pipeline without a real dataset?**
A: I generated a controlled synthetic before/after image pair with a known structural change (an added rectangular "wall") using OpenCV directly, ran the comparison pipeline against it, and confirmed the output — a 29% change measurement and a bounding box that correctly outlined the added structure — matched what a correct implementation should produce. This validates the pipeline's logic and mechanics, which is different from validating real-world accuracy on noisy site photos, and I'm explicit about that distinction.

**Q: What haven't you tested?**
A: Full end-to-end testing against a live MySQL database and a running browser session — the authoring environment for this project didn't have a live MySQL server or headless browser available. I documented a manual QA checklist (docs/testing/TEST_REPORT.md) covering exactly what to verify once deployed: user registration/login, project creation with role restrictions, upload-to-analysis flow, delay-triggering, and report generation.

## Scope and Future Work

**Q: What would you do with two more months on this project?**
A: Collect and label a small real construction-image dataset and fine-tune YOLOv8 on it, validate the progress-percentage heuristic against real photos with known ground-truth progress (ideally from an active site), and add live CCTV/RTSP stream sampling instead of manual snapshot upload.

**Q: Why didn't you implement the voice assistant / multi-language support / drone integration listed in the original brief?**
A: Those require infrastructure or scope beyond a single final-year project — a voice assistant and multi-language UI are meaningful features but tangential to the core AI/CV contribution; drone flight automation needs actual drone hardware/SDK integration I don't have access to. I documented all of these explicitly as future work rather than either skipping them silently or claiming partial, untested implementations.
