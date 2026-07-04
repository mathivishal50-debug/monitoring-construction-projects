```mermaid
sequenceDiagram
    actor U as Site Supervisor
    participant FE as React Frontend
    participant API as Flask API
    participant CV as OpenCV Engine
    participant YOLO as YOLOv8 Detector
    participant DB as MySQL

    U->>FE: Select image + upload
    FE->>API: POST /api/images/upload (multipart)
    API->>API: Compress + save image (by project/date)
    API->>DB: INSERT INTO images
    API-->>FE: 201 Created (image_id)

    FE->>API: POST /api/progress/analyze {current_image_id}
    API->>DB: Fetch most recent previous image
    API->>YOLO: detect_elements(current_image)
    YOLO-->>API: detected elements + boxes
    API->>CV: compare_images(previous, current)
    CV->>CV: Align images (ORB + homography)
    CV->>CV: Compute SSIM diff + contours
    CV-->>API: change_pct, ssim_score, diff_image_path
    API->>API: estimate_progress_pct(...)
    API->>DB: Fetch upcoming schedule milestone
    alt actual progress < planned progress
        API->>DB: UPDATE projects SET status='DELAYED'
        API->>DB: INSERT INTO notifications (DELAY)
    end
    API->>DB: INSERT INTO progress
    API-->>FE: 201 Created (progress record)
    FE-->>U: Show updated progress %, diff overlay, chart
```
