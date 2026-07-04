```mermaid
erDiagram
    USERS ||--o{ PROJECTS : creates
    USERS ||--o{ IMAGES : uploads
    USERS ||--o{ REPORTS : generates
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o| ENGINEERS : "is a"
    PROJECTS ||--o{ IMAGES : contains
    PROJECTS ||--o{ PROGRESS : tracks
    PROJECTS ||--o{ SCHEDULES : has
    PROJECTS ||--o{ REPORTS : has
    PROJECTS ||--o{ NOTIFICATIONS : triggers
    PROJECTS ||--o{ PROJECT_ENGINEERS : "assigned via"
    ENGINEERS ||--o{ PROJECT_ENGINEERS : "assigned via"
    IMAGES ||--o{ PROGRESS : "compared in (current)"
    IMAGES ||--o{ PROGRESS : "compared in (previous)"

    USERS {
        int user_id PK
        string full_name
        string email
        string password_hash
        enum role
        string phone
        boolean is_active
    }
    ENGINEERS {
        int engineer_id PK
        int user_id FK
        string specialization
        string license_no
        int years_experience
    }
    PROJECTS {
        int project_id PK
        string name
        string location
        text description
        string blueprint_path
        date start_date
        date deadline
        enum status
        int created_by FK
    }
    PROJECT_ENGINEERS {
        int project_id FK
        int engineer_id FK
    }
    SCHEDULES {
        int schedule_id PK
        int project_id FK
        string milestone_name
        date planned_date
        decimal planned_progress_pct
    }
    IMAGES {
        int image_id PK
        int project_id FK
        int uploaded_by FK
        enum source
        string file_path
        date captured_date
        int file_size_kb
    }
    PROGRESS {
        int progress_id PK
        int project_id FK
        int current_image_id FK
        int previous_image_id FK
        decimal progress_pct
        decimal change_pct
        json detected_elements
        string diff_image_path
        decimal ai_confidence
    }
    REPORTS {
        int report_id PK
        int project_id FK
        int generated_by FK
        string file_path
        text summary
    }
    NOTIFICATIONS {
        int notification_id PK
        int user_id FK
        int project_id FK
        enum type
        string message
        boolean is_read
    }
    LOGS {
        int log_id PK
        int user_id FK
        string action
        text details
        string ip_address
    }
```
