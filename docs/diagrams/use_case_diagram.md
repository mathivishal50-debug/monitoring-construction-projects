```mermaid
flowchart LR
    Admin([Admin])
    Engineer([Engineer])
    Supervisor([Site Supervisor])

    subgraph System["BuildTrack System"]
        UC1(Login)
        UC2(Manage Users)
        UC3(Create / Edit Project)
        UC4(Assign Engineer)
        UC5(Upload Site Image)
        UC6(Run AI Progress Analysis)
        UC7(View Dashboard)
        UC8(View Progress Timeline)
        UC9(Generate PDF Report)
        UC10(Receive Delay Notification)
        UC11(View Before/After Comparison)
    end

    Admin --> UC1
    Admin --> UC2
    Admin --> UC3
    Admin --> UC4
    Admin --> UC7
    Admin --> UC9

    Engineer --> UC1
    Engineer --> UC3
    Engineer --> UC4
    Engineer --> UC5
    Engineer --> UC6
    Engineer --> UC7
    Engineer --> UC8
    Engineer --> UC9
    Engineer --> UC10
    Engineer --> UC11

    Supervisor --> UC1
    Supervisor --> UC5
    Supervisor --> UC7
    Supervisor --> UC8
    Supervisor --> UC10
    Supervisor --> UC11

    UC5 -.includes.-> UC6
```
