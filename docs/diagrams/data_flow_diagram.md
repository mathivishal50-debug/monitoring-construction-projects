```mermaid
flowchart TB
    subgraph L0["Level 0 — Context Diagram"]
        User0((User: Admin /<br/>Engineer / Supervisor))
        Sys0[BuildTrack<br/>Construction Monitoring System]
        User0 -->|Images, project data, credentials| Sys0
        Sys0 -->|Dashboards, reports, notifications| User0
    end
```

```mermaid
flowchart LR
    U[User]
    P1[1.0 Authenticate User]
    P2[2.0 Manage Projects]
    P3[3.0 Upload & Store Images]
    P4[4.0 AI Progress Analysis]
    P5[5.0 Delay Prediction]
    P6[6.0 Generate Reports]
    P7[7.0 Notify Users]

    DS1[(Users)]
    DS2[(Projects)]
    DS3[(Images)]
    DS4[(Progress)]
    DS5[(Schedules)]
    DS6[(Reports)]
    DS7[(Notifications)]

    U --> P1
    P1 <--> DS1
    P1 -->|JWT token| U

    U --> P2
    P2 <--> DS2

    U --> P3
    P3 <--> DS3
    P3 --> P4

    P4 <--> DS3
    P4 <--> DS4
    P4 --> P5

    P5 <--> DS5
    P5 --> P7
    P5 --> DS2

    U --> P6
    P6 <--> DS4
    P6 <--> DS2
    P6 <--> DS6
    P6 --> U

    P7 <--> DS7
    P7 --> U
```
