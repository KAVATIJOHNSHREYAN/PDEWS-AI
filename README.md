# PDEWS AI — Production Disruption Early Warning System

An enterprise-grade, AI-powered manufacturing intelligence platform that predicts machine failures, production delays, quality deviations, and inventory shortages before they cause unplanned downtime.

## Key Features
- **Role-Based Access Control (4 Distinct Interfaces)**: `Admin` (Full Plant Control + Developer Tools), `Manager` (Operations, Analytics & Reports), `Engineer` (Machines, AI Engine & Maintenance), and `Supervisor` (Floor Shift Ops & Workforce).
- **AI Predictive Maintenance Engine**: Scikit-Learn `RandomForestClassifier` + `GradientBoostingRegressor` (`92.5%` accuracy) with failure probability, risk level (`Low`/`Medium`/`High`/`Critical`), root cause analysis, recommendations, `₹` Cost-of-Downtime Estimator, and One-Click Auto-Dispatch.
- **Digital Twin Factory**: Live animated assembly conveyor, machine cells, thermal/health indicators, power draw, and Emergency Shutdown simulation.
- **Andhra Pradesh Google Maps**: Real interactive Google Maps view across 11 AP industrial hubs (Visakhapatnam, Kakinada, Rajahmundry, Vijayawada, Amaravati, Guntur, Nellore, Tirupati, Sri City, Kurnool, Anantapur) with live machine telemetry.
- **Executive Analytics & Sustainability**: OEE, MTBF/MTTR, CO₂ emissions, energy efficiency, and monthly revenue impact (`₹ Cr`).
- **Multilingual Voice AI Copilot**: Floating assistant supporting **English + Telugu (`తెలుగు`)** with voice output.
- **Real-Time WebSocket Alerts**: Live `/ws/alerts` push notifications in the top navbar.
- **Reports & Exports**: Daily/Weekly/Monthly reports with **CSV** and **PDF** export.

## Tech Stack
- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Framer Motion, React Query, Axios, Lucide Icons
- **Backend**: FastAPI, Python 3.13, SQLAlchemy, SQLite, Pydantic, JWT (`python-jose`, `passlib`), ReportLab
- **AI / Data**: Scikit-Learn, Pandas, NumPy, Joblib (10 localized CSV datasets, 1,000–1,200 rows each in `datasets/`)

## Quick Start
### Backend
```powershell
cd backend
python -m venv venv
.\venv\Scripts\pip install -r requirements.txt email-validator
.\venv\Scripts\python -m app.services.dataset_generator
.\venv\Scripts\uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### Frontend
```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

## Demo Accounts
- **Admin**: `admin` / `Admin@123`
- **Manager**: `manager` / `Manager@123`
- **Engineer**: `engineer` / `Engineer@123`
- **Supervisor**: `supervisor` / `Supervisor@123`
