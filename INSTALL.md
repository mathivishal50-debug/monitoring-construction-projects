# Installation Guide

## Prerequisites

- Python 3.10+
- Node.js 18+
- MySQL 8.0+
- pip, npm

## 1. Database Setup

```bash
mysql -u root -p
```

Then run:

```sql
SOURCE server/database/mysql.sql;
```

Or from the command line directly:

```bash
mysql -u root -p < server/database/mysql.sql
```

This creates the `construction_monitoring` database with all tables and a placeholder admin user. **Generate a real password hash before using the admin account** — see step 4 below.

## 2. Backend Setup

```bash
cd server
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file (or set environment variables) in `server/`:

```
SECRET_KEY=your-secret-key
JWT_SECRET_KEY=your-jwt-secret
DB_USER=root
DB_PASSWORD=your-mysql-password
DB_HOST=localhost
DB_PORT=3306
DB_NAME=construction_monitoring
```

The first YOLOv8 run will auto-download `yolov8n.pt` (~6MB) from Ultralytics — this needs internet access once.

Run the server:

```bash
python app.py
```

The API will be live at `http://localhost:5000`. Check `http://localhost:5000/api/health`.

## 3. Frontend Setup

```bash
cd client
npm install
npm run dev
```

Visit `http://localhost:5173`. The Vite dev server proxies `/api` requests to the Flask backend (see `vite.config.js`).

## 4. Create Your First Admin User

The seed SQL inserts a placeholder admin with an invalid password hash (on purpose, so no one can log in with a default password). Register a real user instead:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "full_name": "Your Name",
    "email": "you@example.com",
    "password": "ChooseAStrongPassword123",
    "role": "ADMIN"
  }'
```

Then log in from the frontend with those credentials.

## 5. (Optional) Docker

A `docker-compose.yml` is provided at the project root for running MySQL + backend + frontend together:

```bash
docker-compose up --build
```

## Troubleshooting

- **`ModuleNotFoundError: cv2`** — reinstall with `pip install opencv-python-headless` (not the GUI `opencv-python` package, which needs system libraries not present on most servers).
- **YOLOv8 download fails** — check internet access; the model weights download once and are cached locally after that.
- **MySQL connection refused** — confirm `DB_HOST`/`DB_PORT` match your MySQL instance and that the `construction_monitoring` database exists.
- **CORS errors in the browser** — confirm the backend is running on port 5000 and the frontend dev server's proxy config in `vite.config.js` points to it.
