```mermaid
classDiagram
    class User {
        +int user_id
        +string full_name
        +string email
        +string password_hash
        +Role role
        +string phone
        +bool is_active
        +login()
        +register()
    }

    class Engineer {
        +int engineer_id
        +int user_id
        +string specialization
        +string license_no
        +int years_experience
    }

    class Project {
        +int project_id
        +string name
        +string location
        +date start_date
        +date deadline
        +Status status
        +createProject()
        +updateProject()
        +assignEngineer()
    }

    class Schedule {
        +int schedule_id
        +string milestone_name
        +date planned_date
        +decimal planned_progress_pct
    }

    class Image {
        +int image_id
        +Source source
        +string file_path
        +date captured_date
        +compress()
    }

    class Progress {
        +int progress_id
        +decimal progress_pct
        +decimal change_pct
        +json detected_elements
        +string diff_image_path
        +decimal ai_confidence
    }

    class ProgressCompareEngine {
        +alignImages(curr, prev)
        +computeSSIM(img1, img2)
        +compareImages(prevPath, currPath) ProgressResult
        +estimateProgressPct(changePct, prevPct, count) float
    }

    class YoloDetector {
        +detectElements(imagePath) DetectionResult
    }

    class Report {
        +int report_id
        +string file_path
        +text summary
        +generatePdf()
    }

    class Notification {
        +int notification_id
        +NotifType type
        +string message
        +bool is_read
    }

    User "1" --> "0..1" Engineer : is a
    User "1" --> "*" Project : creates
    Project "1" --> "*" Image : contains
    Project "1" --> "*" Schedule : has
    Project "1" --> "*" Progress : tracks
    Project "1" --> "*" Report : has
    Project "*" --> "*" Engineer : assigned
    Image "1" --> "*" Progress : analyzed in
    Progress ..> ProgressCompareEngine : uses
    Progress ..> YoloDetector : uses
    User "1" --> "*" Notification : receives
```
