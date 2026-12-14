# How to Present My Project (TCS Hackathon Guide)

## 1. The 30-Second Hook (Simple & Memorable)
> *"In manufacturing, a single unexpected machine breakdown can stop an entire assembly line and cost lakhs of rupees per hour. **PDEWS AI** is an **Early Warning System**—like a fitness tracker + weather radar for factories. It predicts machine failures **before** they happen, explains **why**, calculates the **₹ cost impact**, and lets engineers **auto-dispatch** maintenance in one click."*

---

## 2. Easy 3-Minute Live Demo Order
1. **Login & 4 Role-Based Interfaces (20 sec)**
   - Show the Login page + Register New User.
   - Mention: *"We have 4 separate interfaces—Admin (with Developer Tools), Manager (Analytics & Reports), Engineer (AI & Machines), and Supervisor (Shift Ops)."*
   - Sign in as `admin` / `Admin@123`.

2. **Dashboard & Real-Time WebSocket Alerts (30 sec)**
   - Point out the KPI cards, Shift Production chart, and the **live notification bell** in the top bar.

3. **3D/Google Maps — Andhra Pradesh Industrial Hubs (30 sec)**
   - Open **AP Plant Map** and click **Visakhapatnam**, **Vijayawada**, **Sri City**, **Tirupati**, etc.
   - Show live machine health per city.

4. **Digital Twin Factory (30 sec)**
   - Open **Digital Twin**, show the live animated conveyor and machine health cells, and click **Emergency Shutdown** to demonstrate safety control.

5. **AI Engine + Cost Estimator + Auto-Dispatch (45 sec)**
   - Open **AI Engine**, run a prediction with high temperature/vibration, show the **Risk Level**, **Root Cause**, **₹ Net Savings**, and click **Auto-Dispatch** to create a maintenance ticket.

6. **Multilingual Voice AI Copilot (25 sec)**
   - Click the floating **AI Plant Copilot** button, ask *"Which machines are critical?"*, and toggle **EN / తెలుగు** to show Telugu voice output.

---

## 3. Common Judge Questions & Easy Answers
- **Q: What AI model did you use?**
  - *A: Scikit-Learn Random Forest Classifier for Risk Level (92.5% accuracy) and Gradient Boosting Regressor for Health Score, trained on 1,000+ industrial records.*
- **Q: Is the data real or random?**
  - *A: We engineered 10 interconnected datasets (1,000–1,200 rows each) localized to Andhra Pradesh industrial hubs with realistic sensor anomalies, foreign keys, and INR (`₹`) costing.*
- **Q: How is it deployed?**
  - *A: Docker-ready (`docker-compose.yml`), pushed to GitHub, and ready for Railway/Render + Vercel.*
