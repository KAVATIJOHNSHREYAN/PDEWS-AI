import os
import random
from datetime import datetime, timedelta
from pathlib import Path
import numpy as np
import pandas as pd
from passlib.context import CryptContext
from sqlalchemy.orm import Session

from app.core.database import Base, engine, SessionLocal
from app.models.models import (
    Alert,
    Inventory,
    Machine,
    Maintenance,
    Prediction,
    Production,
    Quality,
    Report,
    Supplier,
    User,
    Workforce,
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

BASE_DIR = Path(__file__).resolve().parents[3]
DATASETS_DIR = BASE_DIR / "datasets"


def generate_datasets(num_records: int = 1000) -> dict:
    DATASETS_DIR.mkdir(parents=True, exist_ok=True)
    rng = np.random.default_rng(42)
    random.seed(42)
    now = datetime(2026, 12, 14, 12, 0, 0)

    # 1. Suppliers (1,000) - Andhra Pradesh & India localized
    ap_cities = [
        "Visakhapatnam, AP",
        "Vijayawada, AP",
        "Sri City, AP",
        "Kakinada, AP",
        "Tirupati, AP",
        "Guntur, AP",
        "Nellore, AP",
        "Rajahmundry, AP",
    ]
    supplier_rows = []
    for i in range(1, num_records + 1):
        rel = round(float(np.clip(rng.normal(93.5, 4.5), 72.0, 99.9)), 2)
        supplier_rows.append({
            "id": i,
            "supplier_code": f"SUP-{i:04d}",
            "name": f"Andhra Industrial Supply #{i}",
            "contact_email": f"logistics{i}@apindsupply.in",
            "lead_time_days": int(rng.integers(2, 21)),
            "reliability_score": rel,
            "country": random.choice(ap_cities),
            "status": "Active" if rel >= 80 else "On Watch",
            "created_at": (now - timedelta(days=int(rng.integers(30, 365)))).isoformat(),
        })
    df_suppliers = pd.DataFrame(supplier_rows)
    df_suppliers.to_csv(DATASETS_DIR / "suppliers.csv", index=False, encoding="utf-8")

    # 2. Workforce (1,000)
    roles = ["Maintenance Technician", "Quality Inspector", "Machine Operator", "Line Supervisor", "Reliability Engineer"]
    shifts = ["Morning", "Afternoon", "Night"]
    depts = ["Assembly", "Machining", "Packaging", "Quality Assurance", "Maintenance"]
    skills = ["Junior", "Mid-Level", "Senior", "Lead"]
    workforce_rows = []
    for i in range(1, num_records + 1):
        att = round(float(np.clip(rng.normal(95.0, 4.0), 78.0, 100.0)), 2)
        avail = random.choices(["Available", "On Shift", "On Leave"], weights=[0.45, 0.45, 0.10])[0]
        workforce_rows.append({
            "id": i,
            "employee_id": f"EMP-{i:04d}",
            "full_name": f"Operator {i:04d}",
            "role": random.choice(roles),
            "shift": random.choice(shifts),
            "department": random.choice(depts),
            "skill_level": random.choice(skills),
            "availability_status": avail,
            "attendance_rate": att,
            "created_at": (now - timedelta(days=int(rng.integers(60, 720)))).isoformat(),
        })
    df_workforce = pd.DataFrame(workforce_rows)
    df_workforce.to_csv(DATASETS_DIR / "workforce.csv", index=False, encoding="utf-8")

    # 3. Machines (1,000)
    m_types = ["CNC Mill", "Hydraulic Press", "Robotic Welder", "Injection Molder", "Conveyor Drive", "Packaging Unit"]
    lines = ["Line-A", "Line-B", "Line-C", "Line-D", "Line-E"]
    locations = ["Visakhapatnam Plant - Bay 1", "Sri City SEZ - Bay 2", "Vijayawada Hub - Bay 3", "Kakinada Unit - Bay 4", "Tirupati Cleanroom"]
    machine_rows = []
    for i in range(1, num_records + 1):
        is_anomaly = rng.random() < 0.18
        if is_anomaly:
            temp = round(float(rng.uniform(86.0, 112.0)), 2)
            pressure = round(float(rng.uniform(125.0, 165.0)), 2)
            vib = round(float(rng.uniform(4.2, 8.9)), 2)
            health = round(float(np.clip(100 - (temp - 65) * 0.9 - vib * 5.2, 18.0, 68.0)), 2)
            status = "Critical" if health < 45 else "Warning"
        else:
            temp = round(float(rng.normal(66.0, 5.5)), 2)
            pressure = round(float(rng.normal(102.0, 8.0)), 2)
            vib = round(float(np.clip(rng.normal(1.4, 0.45), 0.3, 3.2)), 2)
            health = round(float(np.clip(rng.normal(91.0, 5.0), 72.0, 99.8)), 2)
            status = random.choices(["Running", "Maintenance", "Offline"], weights=[0.90, 0.07, 0.03])[0]

        runtime = round(float(rng.uniform(250.0, 8500.0)), 1)
        downtime = round(float(runtime * rng.uniform(0.01, 0.14 if is_anomaly else 0.04)), 1)
        machine_rows.append({
            "id": i,
            "machine_code": f"MCH-{i:04d}",
            "name": f"{random.choice(m_types)} #{i:03d}",
            "machine_type": random.choice(m_types),
            "line": random.choice(lines),
            "location": random.choice(locations),
            "temperature": temp,
            "pressure": pressure,
            "vibration": vib,
            "runtime_hours": runtime,
            "downtime_hours": downtime,
            "status": status,
            "health_score": health,
            "last_maintenance_at": (now - timedelta(days=int(rng.integers(1, 90)))).isoformat(),
            "created_at": (now - timedelta(days=int(rng.integers(100, 500)))).isoformat(),
        })
    df_machines = pd.DataFrame(machine_rows)
    df_machines.to_csv(DATASETS_DIR / "machines.csv", index=False, encoding="utf-8")

    # 4. Production (1,200)
    products = ["Precision Gear Housing", "EV Stator Core", "Hydraulic Manifold", "Aero Bracket X2", "Polymer Valve"]
    prod_rows = []
    for i in range(1, 1201):
        m_id = int(rng.integers(1, num_records + 1))
        target = int(rng.integers(200, 1200))
        eff = round(float(np.clip(rng.normal(90.5, 9.5), 48.0, 104.0)), 2)
        actual = int(round(target * (eff / 100.0)))
        status = "Completed" if eff >= 85 else ("Delayed" if eff >= 65 else "Halted")
        start = now - timedelta(hours=int(rng.integers(1, 720)))
        prod_rows.append({
            "id": i,
            "order_code": f"PRD-{i:05d}",
            "machine_id": m_id,
            "product_name": random.choice(products),
            "shift": random.choice(shifts),
            "target_units": target,
            "actual_units": actual,
            "efficiency_pct": eff,
            "status": status,
            "scheduled_start": start.isoformat(),
            "scheduled_end": (start + timedelta(hours=8)).isoformat(),
            "created_at": start.isoformat(),
        })
    df_production = pd.DataFrame(prod_rows)
    df_production.to_csv(DATASETS_DIR / "production.csv", index=False, encoding="utf-8")

    # 5. Maintenance (1,000)
    maint_types = ["Preventive", "Corrective", "Predictive"]
    maint_statuses = ["Scheduled", "In Progress", "Completed", "Overdue"]
    priorities = ["Low", "Medium", "High", "Critical"]
    maint_rows = []
    for i in range(1, num_records + 1):
        m_id = int(rng.integers(1, num_records + 1))
        t_id = int(rng.integers(1, num_records + 1))
        st = random.choices(maint_statuses, weights=[0.30, 0.20, 0.40, 0.10])[0]
        sched = now + timedelta(days=int(rng.integers(-30, 30)))
        comp = (sched + timedelta(hours=int(rng.integers(2, 12)))).isoformat() if st == "Completed" else ""
        maint_rows.append({
            "id": i,
            "ticket_code": f"MNT-{i:04d}",
            "machine_id": m_id,
            "technician_id": t_id,
            "maintenance_type": random.choice(maint_types),
            "description": f"Routine bearing, thermal & calibration check for MCH-{m_id:04d}",
            "scheduled_date": sched.isoformat(),
            "completed_date": comp,
            "cost": round(float(rng.uniform(180.0, 4500.0)), 2),
            "status": st,
            "priority": random.choice(priorities),
            "created_at": (now - timedelta(days=int(rng.integers(1, 60)))).isoformat(),
        })
    df_maintenance = pd.DataFrame(maint_rows)
    df_maintenance.to_csv(DATASETS_DIR / "maintenance.csv", index=False, encoding="utf-8")

    # 6. Inventory (1,000)
    categories = ["Raw Alloy", "Bearings & Seals", "Lubricants", "Electronics", "Fasteners", "Coolants"]
    units = ["kg", "units", "liters", "meters"]
    inv_rows = []
    for i in range(1, num_records + 1):
        min_t = round(float(rng.uniform(50.0, 300.0)), 1)
        is_shortage = rng.random() < 0.20
        curr = round(float(min_t * rng.uniform(0.15, 0.90) if is_shortage else min_t * rng.uniform(1.1, 4.5)), 1)
        status = "Critical Shortage" if curr < min_t * 0.5 else ("Low Stock" if curr < min_t else "Adequate")
        inv_rows.append({
            "id": i,
            "material_code": f"INV-{i:04d}",
            "name": f"Industrial Material #{i:04d}",
            "category": random.choice(categories),
            "current_stock": curr,
            "min_threshold": min_t,
            "unit": random.choice(units),
            "unit_cost": round(float(rng.uniform(4.5, 420.0)), 2),
            "supplier_id": int(rng.integers(1, num_records + 1)),
            "status": status,
            "last_restocked_at": (now - timedelta(days=int(rng.integers(1, 45)))).isoformat(),
            "created_at": (now - timedelta(days=int(rng.integers(45, 365)))).isoformat(),
        })
    df_inventory = pd.DataFrame(inv_rows)
    df_inventory.to_csv(DATASETS_DIR / "inventory.csv", index=False, encoding="utf-8")

    # 7. Quality (1,200)
    qual_rows = []
    for i in range(1, 1201):
        p_id = int(rng.integers(1, 1201))
        m_id = int(df_production.loc[p_id - 1, "machine_id"])
        insp_id = int(rng.integers(1, num_records + 1))
        sample = int(rng.integers(50, 250))
        defects = int(rng.binomial(sample, 0.08 if rng.random() < 0.15 else 0.015))
        scrap = round((defects / sample) * 100.0, 2)
        q_score = round(max(0.0, 100.0 - scrap * 2.5), 2)
        res = "Pass" if scrap < 3.0 else ("Warning" if scrap < 6.0 else "Fail")
        qual_rows.append({
            "id": i,
            "inspection_code": f"QAL-{i:05d}",
            "production_id": p_id,
            "machine_id": m_id,
            "inspector_id": insp_id,
            "sample_size": sample,
            "defects_found": defects,
            "scrap_rate": scrap,
            "quality_score": q_score,
            "result": res,
            "notes": f"Automated optical & dimensional inspection ({res})",
            "inspected_at": (now - timedelta(hours=int(rng.integers(1, 720)))).isoformat(),
        })
    df_quality = pd.DataFrame(qual_rows)
    df_quality.to_csv(DATASETS_DIR / "quality.csv", index=False, encoding="utf-8")

    # 8. Alerts (1,000)
    severities = ["Critical", "Warning", "Success", "Info"]
    alert_cats = ["Machine", "Production", "Inventory", "Quality", "Maintenance", "AI"]
    alert_rows = []
    for i in range(1, num_records + 1):
        sev = random.choices(severities, weights=[0.18, 0.35, 0.22, 0.25])[0]
        m_id = int(rng.integers(1, num_records + 1))
        ack = sev in ("Success", "Info") or rng.random() < 0.4
        alert_rows.append({
            "id": i,
            "alert_code": f"ALT-{i:04d}",
            "title": f"{sev} {random.choice(alert_cats)} Event on MCH-{m_id:04d}",
            "message": f"Detected {sev.lower()} operational threshold event requiring review.",
            "severity": sev,
            "category": random.choice(alert_cats),
            "machine_id": m_id,
            "is_acknowledged": bool(ack),
            "status": "Resolved" if ack and rng.random() < 0.5 else ("Acknowledged" if ack else "Active"),
            "created_at": (now - timedelta(hours=int(rng.integers(1, 500)))).isoformat(),
        })
    df_alerts = pd.DataFrame(alert_rows)
    df_alerts.to_csv(DATASETS_DIR / "alerts.csv", index=False, encoding="utf-8")

    # 9. Predictions (1,000)
    pred_rows = []
    for i in range(1, num_records + 1):
        m_row = df_machines.loc[i - 1]
        prob = round(float(np.clip((100.0 - float(m_row["health_score"])) / 100.0 + rng.normal(0, 0.04), 0.02, 0.99)), 4)
        if prob >= 0.75:
            risk = "Critical"
            cause = "Severe bearing wear & thermal overload"
            rec = "Immediate shutdown and emergency bearing/cooling replacement"
        elif prob >= 0.50:
            risk = "High"
            cause = "Elevated vibration & pressure drift"
            rec = "Schedule predictive maintenance within 24 hours"
        elif prob >= 0.25:
            risk = "Medium"
            cause = "Minor thermal variance during peak shift"
            rec = "Monitor sensor telemetry and inspect coolant flow"
        else:
            risk = "Low"
            cause = "Nominal operating parameters"
            rec = "Continue standard preventive maintenance schedule"

        pred_rows.append({
            "id": i,
            "prediction_code": f"PRD-AI-{i:04d}",
            "machine_id": int(m_row["id"]),
            "failure_probability": prob,
            "risk_level": risk,
            "predicted_health_score": round(float(m_row["health_score"]), 2),
            "root_cause": cause,
            "recommendation": rec,
            "model_version": "rf-v1.0",
            "predicted_at": (now - timedelta(minutes=int(rng.integers(5, 1440)))).isoformat(),
        })
    df_predictions = pd.DataFrame(pred_rows)
    df_predictions.to_csv(DATASETS_DIR / "predictions.csv", index=False, encoding="utf-8")

    # 10. Reports (1,000)
    rep_types = ["Daily", "Weekly", "Monthly"]
    rep_rows = []
    for i in range(1, num_records + 1):
        r_type = random.choice(rep_types)
        rep_rows.append({
            "id": i,
            "report_code": f"RPT-{i:04d}",
            "title": f"{r_type} Plant Disruption & OEE Summary #{i:04d}",
            "report_type": r_type,
            "generated_by": 1,
            "summary": f"Automated {r_type.lower()} analytics covering machine health, OEE, scrap rate, and AI risk alerts.",
            "total_production": int(rng.integers(12000, 85000)),
            "avg_efficiency": round(float(rng.uniform(82.0, 96.5)), 2),
            "avg_health_score": round(float(rng.uniform(78.0, 94.0)), 2),
            "critical_alerts_count": int(rng.integers(0, 18)),
            "created_at": (now - timedelta(days=int(rng.integers(0, 365)))).isoformat(),
        })
    df_reports = pd.DataFrame(rep_rows)
    df_reports.to_csv(DATASETS_DIR / "reports.csv", index=False, encoding="utf-8")

    return {
        "suppliers": len(df_suppliers),
        "workforce": len(df_workforce),
        "machines": len(df_machines),
        "production": len(df_production),
        "maintenance": len(df_maintenance),
        "inventory": len(df_inventory),
        "quality": len(df_quality),
        "alerts": len(df_alerts),
        "predictions": len(df_predictions),
        "reports": len(df_reports),
    }


def seed_database(db: Session, limit_per_table: int = 100) -> None:
    if db.query(User).count() == 0:
        default_users = [
            User(
                username="admin",
                email="admin@pdews.ai",
                full_name="Alex Mercer",
                hashed_password=pwd_context.hash("Admin@123"),
                role="Admin",
                department="Plant Operations",
            ),
            User(
                username="manager",
                email="manager@pdews.ai",
                full_name="Priya Nair",
                hashed_password=pwd_context.hash("Manager@123"),
                role="Manager",
                department="Production",
            ),
            User(
                username="engineer",
                email="engineer@pdews.ai",
                full_name="Marcus Vance",
                hashed_password=pwd_context.hash("Engineer@123"),
                role="Engineer",
                department="Reliability & AI",
            ),
            User(
                username="supervisor",
                email="supervisor@pdews.ai",
                full_name="Elena Rostova",
                hashed_password=pwd_context.hash("Supervisor@123"),
                role="Supervisor",
                department="Floor Shift A",
            ),
        ]
        db.add_all(default_users)
        db.commit()

    if db.query(Machine).count() > 0:
        return

    # Load from CSVs
    df_sup = pd.read_csv(DATASETS_DIR / "suppliers.csv").head(limit_per_table)
    for _, r in df_sup.iterrows():
        db.add(Supplier(
            id=int(r["id"]),
            supplier_code=r["supplier_code"],
            name=r["name"],
            contact_email=r["contact_email"],
            lead_time_days=int(r["lead_time_days"]),
            reliability_score=float(r["reliability_score"]),
            country=r["country"],
            status=r["status"],
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    df_wf = pd.read_csv(DATASETS_DIR / "workforce.csv").head(limit_per_table)
    for _, r in df_wf.iterrows():
        db.add(Workforce(
            id=int(r["id"]),
            employee_id=r["employee_id"],
            full_name=r["full_name"],
            role=r["role"],
            shift=r["shift"],
            department=r["department"],
            skill_level=r["skill_level"],
            availability_status=r["availability_status"],
            attendance_rate=float(r["attendance_rate"]),
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    df_mch = pd.read_csv(DATASETS_DIR / "machines.csv").head(limit_per_table)
    valid_mch_ids = set(df_mch["id"].astype(int).tolist())
    for _, r in df_mch.iterrows():
        db.add(Machine(
            id=int(r["id"]),
            machine_code=r["machine_code"],
            name=r["name"],
            machine_type=r["machine_type"],
            line=r["line"],
            location=r["location"],
            temperature=float(r["temperature"]),
            pressure=float(r["pressure"]),
            vibration=float(r["vibration"]),
            runtime_hours=float(r["runtime_hours"]),
            downtime_hours=float(r["downtime_hours"]),
            status=r["status"],
            health_score=float(r["health_score"]),
            last_maintenance_at=datetime.fromisoformat(r["last_maintenance_at"]),
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    df_prod = pd.read_csv(DATASETS_DIR / "production.csv")
    df_prod = df_prod[df_prod["machine_id"].isin(valid_mch_ids)].head(limit_per_table)
    valid_prod_ids = set(df_prod["id"].astype(int).tolist())
    for _, r in df_prod.iterrows():
        db.add(Production(
            id=int(r["id"]),
            order_code=r["order_code"],
            machine_id=int(r["machine_id"]),
            product_name=r["product_name"],
            shift=r["shift"],
            target_units=int(r["target_units"]),
            actual_units=int(r["actual_units"]),
            efficiency_pct=float(r["efficiency_pct"]),
            status=r["status"],
            scheduled_start=datetime.fromisoformat(r["scheduled_start"]),
            scheduled_end=datetime.fromisoformat(r["scheduled_end"]),
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    valid_wf_ids = set(df_wf["id"].astype(int).tolist())
    df_mnt = pd.read_csv(DATASETS_DIR / "maintenance.csv")
    df_mnt = df_mnt[df_mnt["machine_id"].isin(valid_mch_ids) & df_mnt["technician_id"].isin(valid_wf_ids)].head(limit_per_table)
    for _, r in df_mnt.iterrows():
        comp_dt = datetime.fromisoformat(r["completed_date"]) if pd.notna(r["completed_date"]) and r["completed_date"] else None
        db.add(Maintenance(
            id=int(r["id"]),
            ticket_code=r["ticket_code"],
            machine_id=int(r["machine_id"]),
            technician_id=int(r["technician_id"]),
            maintenance_type=r["maintenance_type"],
            description=r["description"],
            scheduled_date=datetime.fromisoformat(r["scheduled_date"]),
            completed_date=comp_dt,
            cost=float(r["cost"]),
            status=r["status"],
            priority=r["priority"],
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    valid_sup_ids = set(df_sup["id"].astype(int).tolist())
    df_inv = pd.read_csv(DATASETS_DIR / "inventory.csv")
    df_inv = df_inv[df_inv["supplier_id"].isin(valid_sup_ids)].head(limit_per_table)
    for _, r in df_inv.iterrows():
        db.add(Inventory(
            id=int(r["id"]),
            material_code=r["material_code"],
            name=r["name"],
            category=r["category"],
            current_stock=float(r["current_stock"]),
            min_threshold=float(r["min_threshold"]),
            unit=r["unit"],
            unit_cost=float(r["unit_cost"]),
            supplier_id=int(r["supplier_id"]),
            status=r["status"],
            last_restocked_at=datetime.fromisoformat(r["last_restocked_at"]),
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    df_qual = pd.read_csv(DATASETS_DIR / "quality.csv")
    df_qual = df_qual[
        df_qual["production_id"].isin(valid_prod_ids)
        & df_qual["machine_id"].isin(valid_mch_ids)
        & df_qual["inspector_id"].isin(valid_wf_ids)
    ].head(limit_per_table)
    for _, r in df_qual.iterrows():
        db.add(Quality(
            id=int(r["id"]),
            inspection_code=r["inspection_code"],
            production_id=int(r["production_id"]),
            machine_id=int(r["machine_id"]),
            inspector_id=int(r["inspector_id"]),
            sample_size=int(r["sample_size"]),
            defects_found=int(r["defects_found"]),
            scrap_rate=float(r["scrap_rate"]),
            quality_score=float(r["quality_score"]),
            result=r["result"],
            notes=r["notes"],
            inspected_at=datetime.fromisoformat(r["inspected_at"]),
        ))
    db.commit()

    df_alt = pd.read_csv(DATASETS_DIR / "alerts.csv")
    df_alt = df_alt[df_alt["machine_id"].isin(valid_mch_ids)].head(limit_per_table)
    for _, r in df_alt.iterrows():
        db.add(Alert(
            id=int(r["id"]),
            alert_code=r["alert_code"],
            title=r["title"],
            message=r["message"],
            severity=r["severity"],
            category=r["category"],
            machine_id=int(r["machine_id"]),
            is_acknowledged=bool(r["is_acknowledged"]),
            status=r["status"],
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()

    df_pred = pd.read_csv(DATASETS_DIR / "predictions.csv")
    df_pred = df_pred[df_pred["machine_id"].isin(valid_mch_ids)].head(limit_per_table)
    for _, r in df_pred.iterrows():
        db.add(Prediction(
            id=int(r["id"]),
            prediction_code=r["prediction_code"],
            machine_id=int(r["machine_id"]),
            failure_probability=float(r["failure_probability"]),
            risk_level=r["risk_level"],
            predicted_health_score=float(r["predicted_health_score"]),
            root_cause=r["root_cause"],
            recommendation=r["recommendation"],
            model_version=r["model_version"],
            predicted_at=datetime.fromisoformat(r["predicted_at"]),
        ))
    db.commit()

    df_rep = pd.read_csv(DATASETS_DIR / "reports.csv").head(20)
    for _, r in df_rep.iterrows():
        db.add(Report(
            id=int(r["id"]),
            report_code=r["report_code"],
            title=r["title"],
            report_type=r["report_type"],
            generated_by=1,
            summary=r["summary"],
            total_production=int(r["total_production"]),
            avg_efficiency=float(r["avg_efficiency"]),
            avg_health_score=float(r["avg_health_score"]),
            critical_alerts_count=int(r["critical_alerts_count"]),
            created_at=datetime.fromisoformat(r["created_at"]),
        ))
    db.commit()


if __name__ == "__main__":
    Base.metadata.create_all(bind=engine)
    counts = generate_datasets(1000)
    print("Generated CSV datasets:", counts)
    db = SessionLocal()
    try:
        seed_database(db, limit_per_table=100)
        print("Database seeded successfully.")
    finally:
        db.close()
