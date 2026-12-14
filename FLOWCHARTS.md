# System Flowcharts — PDEWS AI

## 1. High-Level System Architecture
```mermaid
flowchart LR
    U["User Browser (React + Vite + Tailwind)"] -->|REST + JWT| API["FastAPI Backend"]
    U -->|WebSocket /ws/alerts| WS["Live Alert Stream"]
    API --> AUTH["JWT & RBAC Security"]
    API --> DB[("SQLite (pdews.db)")]
    API --> AI["Scikit-Learn AI Engine"]
    AI -->|Trained on| CSV[("10 AP Industrial CSVs")]
```

## 2. AI Prediction & Auto-Dispatch Flow
```mermaid
flowchart TD
    S["Machine Sensor Telemetry (Temp, Pressure, Vibration)"] --> M["RandomForest + GradientBoosting"]
    M --> R{"Risk Level?"}
    R -->|Low / Medium| LOG["Log Prediction & Monitor"]
    R -->|High / Critical| ALT["Create Active Alert + Push via WebSocket"]
    ALT --> DISP["One-Click Auto-Dispatch"]
    DISP --> MNT["Create Predictive Maintenance Ticket"]
```

## 3. Role-Based Access Flow (4 Interfaces)
```mermaid
flowchart TD
    L["Login / Register"] --> JWT["Issue JWT Token"]
    JWT --> ROLE{"User Role"}
    ROLE -->|Admin| A["Full Control + Developer Tools + User Mgmt"]
    ROLE -->|Manager| M["Dashboard, Production, Inventory, Analytics, Reports"]
    ROLE -->|Engineer| E["Machines, AI Engine, Maintenance, Digital Twin"]
    ROLE -->|Supervisor| S["Shift Production, Workforce, Quality, Alerts"]
```
