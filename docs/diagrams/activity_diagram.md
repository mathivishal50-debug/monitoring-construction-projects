```mermaid
flowchart TD
    Start([Start]) --> A[User captures site image]
    A --> B[Upload image to project]
    B --> C{First image for project?}
    C -->|Yes| D[Store as baseline, progress = 5%]
    C -->|No| E[Fetch most recent previous image]
    E --> F[Align images: ORB feature matching + homography]
    F --> G[Compute SSIM structural difference]
    G --> H[Threshold + find changed contour regions]
    H --> I[Run YOLOv8 detection on current image]
    I --> J[Combine change % + detection count -> progress %]
    J --> K{Progress % below planned milestone?}
    K -->|Yes| L[Mark project DELAYED]
    L --> M[Create delay notification]
    K -->|No| N[Keep current status]
    M --> O[Save progress record + diff image]
    N --> O
    D --> O
    O --> P[Update dashboard + timeline chart]
    P --> End([End])
```
