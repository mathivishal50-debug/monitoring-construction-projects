# Testing Report — BuildTrack

This report documents what was actually tested and verified while building this project, and what still needs manual verification once deployed with a live MySQL instance (which isn't available in the authoring environment this project was built in).

## 1. Backend — Static / Syntax Verification

All Python backend modules were compiled with `python -m py_compile` to catch syntax errors.

| Module | Result |
|---|---|
| `app.py` | ✅ Pass |
| `config.py` | ✅ Pass |
| `extensions.py` | ✅ Pass |
| `models/models.py` | ✅ Pass |
| `routes/auth.py` | ✅ Pass |
| `routes/projects.py` | ✅ Pass |
| `routes/images.py` | ✅ Pass |
| `routes/progress.py` | ✅ Pass |
| `routes/dashboard.py` | ✅ Pass |
| `routes/reports.py` | ✅ Pass |
| `routes/notifications.py` | ✅ Pass |
| `AI/OpenCV/progress_compare.py` | ✅ Pass |
| `AI/YOLO/detect.py` | ✅ Pass |

## 2. AI/CV Pipeline — Functional Test

The OpenCV comparison engine (`progress_compare.py`) was executed end-to-end with a controlled synthetic test:

**Setup:** Two 600×400 synthetic images were generated with OpenCV — Image A ("previous") shows a gray site with a foundation slab; Image B ("current") is identical but with an added rectangular wall structure.

**Test steps:**
1. `compare_images(prev_path, curr_path, diff_output_path)` was called directly.
2. Verified the function completes without error and returns a dict with `change_pct`, `ssim_score`, `diff_image_path`.
3. Verified the diff image file was actually written to disk.
4. Visually inspected the diff overlay to confirm the red bounding box correctly isolates the added wall structure (see `diagrams/png` or the project README for the equivalent illustration).
5. Called `estimate_progress_pct()` with the resulting `change_pct` and confirmed it returns a plausible cumulative percentage (previous_pct=10.0, change_pct=29.25 → result 16.46, i.e., a sensible incremental step, not a jump to 100% or a negative number).

**Result:** ✅ Pass. `change_pct = 29.25`, `ssim_score = 0.9519`. The bounding box tightly matched the synthetic wall region.

**Not tested:** Performance/accuracy on real, noisy site photographs (varying lighting, shadows, camera angle beyond what ORB alignment can correct, partial occlusion by equipment or workers). This is expected to be noisier than the synthetic test and would need tuning of the contour area threshold and SSIM threshold against a small set of real photos before production use.

## 3. PDF Report Generation — Functional Test

The ReportLab-based PDF generation logic used in `routes/reports.py` was executed directly (same API calls: `SimpleDocTemplate`, `Paragraph`, `Image`), producing a valid, non-empty PDF file that embeds the diff image generated in Test 2. Confirmed the output file opens and is well-formed.

## 4. Frontend — Build Verification

```
npm install   → 163 packages installed, no errors
npm run build → production build succeeded
```

Output: `dist/index.html`, a CSS bundle (13.8 kB), and a JS bundle (503 kB, 169 kB gzipped). No TypeScript/JSX/import errors. This confirms:
- All React components (`App.jsx`, `AppShell`, `LoginPage`, `DashboardPage`, `ProjectsPage`, `ProjectDetailPage`, `StatCard`, `ImageUpload`, `ProgressChart`, `BeforeAfterSlider`) import and compile correctly together.
- Tailwind config and custom design tokens compile without errors.
- Routing structure is valid.

**Not tested:** Live rendering in a browser against a running backend (no headless browser available in this environment). Manual QA checklist for that is in Section 6.

## 5. Database Schema — Structural Review

`server/database/mysql.sql` was reviewed for:
- Every foreign key references an existing table/column — ✅ confirmed by inspection.
- Enum values used in `models/models.py` match the SQL schema's `ENUM(...)` definitions exactly — ✅ confirmed (`ADMIN/ENGINEER/SUPERVISOR`, `ACTIVE/COMPLETED/DELAYED/ON_HOLD`, `MOBILE/DRONE/CCTV`, `DELAY/PROGRESS_UPDATE/DEADLINE_NEAR/SYSTEM`).
- Cascading deletes are set where a child record has no meaning without its parent (images, progress, reports, notifications all cascade from `projects`).

**Not tested:** Actual `CREATE TABLE` execution against a live MySQL server (no MySQL instance available in this environment). Run `mysql -u root -p < server/database/mysql.sql` and confirm no errors as the first manual test step after cloning this project.

## 6. Manual QA Checklist (to run after deployment)

Once deployed with a live MySQL instance, run through this checklist:

- [ ] `mysql -u root -p < server/database/mysql.sql` completes with no errors
- [ ] `python app.py` starts and `/api/health` returns `{"status": "ok"}`
- [ ] Register a user via `/api/auth/register`, then log in via `/api/auth/login` and receive a JWT
- [ ] Create a project as an Engineer; confirm a Supervisor cannot delete it (403 expected)
- [ ] Upload two images for the same project on different dates
- [ ] Call `/api/progress/analyze` for the second image; confirm a progress record is created with a non-null `diff_image_path`
- [ ] Add a schedule milestone with a planned percentage higher than actual progress; re-run analysis; confirm the project status becomes `DELAYED` and a notification is created
- [ ] Generate a PDF report and confirm it downloads and opens correctly
- [ ] Log in from the frontend, confirm the dashboard stats match the database state
- [ ] Upload an image from the Project Detail page and confirm the before/after slider updates with real images
- [ ] Confirm role-based UI differences (if implemented further) match role-based API restrictions

## Summary

| Area | Status |
|---|---|
| Backend syntax | ✅ Verified |
| AI/CV core logic | ✅ Verified with functional test |
| PDF generation | ✅ Verified with functional test |
| Frontend build | ✅ Verified |
| Database schema | ✅ Reviewed, not executed against live MySQL |
| Full end-to-end (browser + live API + live DB) | ⏳ Requires manual QA after deployment (checklist above) |
