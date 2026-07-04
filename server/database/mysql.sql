-- ============================================================
-- Construction Progress Monitoring System - Database Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS construction_monitoring
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE construction_monitoring;

-- ------------------------------------------------------------
-- Users (Admin / Engineer / Site Supervisor)
-- ------------------------------------------------------------
CREATE TABLE users (
    user_id       INT AUTO_INCREMENT PRIMARY KEY,
    full_name     VARCHAR(150)  NOT NULL,
    email         VARCHAR(150)  NOT NULL UNIQUE,
    password_hash VARCHAR(255)  NOT NULL,
    role          ENUM('ADMIN', 'ENGINEER', 'SUPERVISOR') NOT NULL DEFAULT 'SUPERVISOR',
    phone         VARCHAR(20),
    is_active     BOOLEAN       NOT NULL DEFAULT TRUE,
    created_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP     DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ------------------------------------------------------------
-- Engineers (extra profile info, linked 1-1 to a user)
-- ------------------------------------------------------------
CREATE TABLE engineers (
    engineer_id   INT AUTO_INCREMENT PRIMARY KEY,
    user_id       INT NOT NULL,
    specialization VARCHAR(120),
    license_no    VARCHAR(60),
    years_experience INT DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Projects
-- ------------------------------------------------------------
CREATE TABLE projects (
    project_id      INT AUTO_INCREMENT PRIMARY KEY,
    name            VARCHAR(200) NOT NULL,
    location        VARCHAR(255),
    description     TEXT,
    blueprint_path  VARCHAR(255),
    start_date      DATE NOT NULL,
    deadline        DATE NOT NULL,
    status          ENUM('ACTIVE', 'COMPLETED', 'DELAYED', 'ON_HOLD') DEFAULT 'ACTIVE',
    created_by      INT NOT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(user_id)
);

-- ------------------------------------------------------------
-- Project <-> Engineer assignment (many-to-many)
-- ------------------------------------------------------------
CREATE TABLE project_engineers (
    project_id   INT NOT NULL,
    engineer_id  INT NOT NULL,
    assigned_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (project_id, engineer_id),
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (engineer_id) REFERENCES engineers(engineer_id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Schedules (planned progress curve, used for delay prediction)
-- ------------------------------------------------------------
CREATE TABLE schedules (
    schedule_id     INT AUTO_INCREMENT PRIMARY KEY,
    project_id      INT NOT NULL,
    milestone_name  VARCHAR(150) NOT NULL,
    planned_date    DATE NOT NULL,
    planned_progress_pct DECIMAL(5,2) NOT NULL,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Images (uploaded from mobile / drone / CCTV)
-- ------------------------------------------------------------
CREATE TABLE images (
    image_id      INT AUTO_INCREMENT PRIMARY KEY,
    project_id    INT NOT NULL,
    uploaded_by   INT NOT NULL,
    source        ENUM('MOBILE', 'DRONE', 'CCTV') NOT NULL DEFAULT 'MOBILE',
    file_path     VARCHAR(255) NOT NULL,
    thumbnail_path VARCHAR(255),
    captured_date DATE NOT NULL,
    file_size_kb  INT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(user_id)
);

-- ------------------------------------------------------------
-- Progress (AI-computed results per image comparison)
-- ------------------------------------------------------------
CREATE TABLE progress (
    progress_id       INT AUTO_INCREMENT PRIMARY KEY,
    project_id        INT NOT NULL,
    current_image_id  INT NOT NULL,
    previous_image_id INT,
    progress_pct      DECIMAL(5,2) NOT NULL,
    change_pct        DECIMAL(5,2),
    detected_elements JSON,          -- e.g. {"wall":3,"column":2,"slab":1}
    diff_image_path   VARCHAR(255),  -- highlighted comparison image
    ai_confidence     DECIMAL(5,2),
    evaluated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (current_image_id) REFERENCES images(image_id),
    FOREIGN KEY (previous_image_id) REFERENCES images(image_id)
);

-- ------------------------------------------------------------
-- Reports (generated PDF reports)
-- ------------------------------------------------------------
CREATE TABLE reports (
    report_id     INT AUTO_INCREMENT PRIMARY KEY,
    project_id    INT NOT NULL,
    generated_by  INT NOT NULL,
    file_path     VARCHAR(255) NOT NULL,
    summary       TEXT,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE,
    FOREIGN KEY (generated_by) REFERENCES users(user_id)
);

-- ------------------------------------------------------------
-- Notifications
-- ------------------------------------------------------------
CREATE TABLE notifications (
    notification_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id         INT NOT NULL,
    project_id      INT,
    type            ENUM('DELAY', 'PROGRESS_UPDATE', 'DEADLINE_NEAR', 'SYSTEM') NOT NULL,
    message         VARCHAR(500) NOT NULL,
    is_read         BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (project_id) REFERENCES projects(project_id) ON DELETE CASCADE
);

-- ------------------------------------------------------------
-- Logs (system / admin audit trail)
-- ------------------------------------------------------------
CREATE TABLE logs (
    log_id      INT AUTO_INCREMENT PRIMARY KEY,
    user_id     INT,
    action      VARCHAR(255) NOT NULL,
    details     TEXT,
    ip_address  VARCHAR(45),
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE SET NULL
);

-- ------------------------------------------------------------
-- Helpful indexes
-- ------------------------------------------------------------
CREATE INDEX idx_images_project ON images(project_id);
CREATE INDEX idx_progress_project ON progress(project_id);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read);
CREATE INDEX idx_projects_status ON projects(status);

-- ------------------------------------------------------------
-- Seed: default admin (password = "Admin@123", bcrypt hash below is a placeholder
-- -- regenerate with server/utils/hash_password.py before real use)
-- ------------------------------------------------------------
INSERT INTO users (full_name, email, password_hash, role)
VALUES ('System Admin', 'admin@construction-monitor.local',
        '$2b$12$REPLACE_WITH_REAL_BCRYPT_HASH', 'ADMIN');
