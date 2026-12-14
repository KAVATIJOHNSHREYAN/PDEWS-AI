from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import (
    Alert,
    Inventory,
    Machine,
    Maintenance,
    Prediction,
    Production,
    Quality,
    User,
)

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])


@router.get("/summary")
def get_dashboard_summary(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    total_machines = db.query(Machine).count()
    running_machines = db.query(Machine).filter(Machine.status == "Running").count()
    critical_machines = db.query(Machine).filter(Machine.status == "Critical").count()
    avg_health = db.query(func.avg(Machine.health_score)).scalar() or 0.0

    total_target = db.query(func.sum(Production.target_units)).scalar() or 0
    total_actual = db.query(func.sum(Production.actual_units)).scalar() or 0
    avg_eff = db.query(func.avg(Production.efficiency_pct)).scalar() or 0.0

    active_alerts = db.query(Alert).filter(Alert.status == "Active").count()
    critical_alerts = (
        db.query(Alert)
        .filter(Alert.severity == "Critical", Alert.status == "Active")
        .count()
    )
    low_stock_items = (
        db.query(Inventory)
        .filter(Inventory.status.in_(["Low Stock", "Critical Shortage"]))
        .count()
    )
    upcoming_maintenance = (
        db.query(Maintenance)
        .filter(Maintenance.status.in_(["Scheduled", "Overdue"]))
        .count()
    )
    avg_quality = db.query(func.avg(Quality.quality_score)).scalar() or 0.0
    high_risk_predictions = (
        db.query(Prediction)
        .filter(Prediction.risk_level.in_(["High", "Critical"]))
        .count()
    )

    # Production by shift
    shifts = ["Morning", "Afternoon", "Night"]
    shift_stats = []
    for sh in shifts:
        t_u = (
            db.query(func.sum(Production.target_units))
            .filter(Production.shift == sh)
            .scalar()
            or 0
        )
        a_u = (
            db.query(func.sum(Production.actual_units))
            .filter(Production.shift == sh)
            .scalar()
            or 0
        )
        shift_stats.append({"shift": sh, "target": int(t_u), "actual": int(a_u)})

    # Machine status breakdown
    statuses = ["Running", "Warning", "Critical", "Maintenance", "Offline"]
    machine_status_breakdown = [
        {
            "status": st,
            "count": db.query(Machine).filter(Machine.status == st).count(),
        }
        for st in statuses
    ]

    recent_alerts = (
        db.query(Alert).order_by(Alert.created_at.desc()).limit(6).all()
    )

    return {
        "kpis": {
            "total_machines": total_machines,
            "running_machines": running_machines,
            "critical_machines": critical_machines,
            "avg_health_score": round(float(avg_health), 2),
            "total_production_units": int(total_actual),
            "target_production_units": int(total_target),
            "avg_efficiency_pct": round(float(avg_eff), 2),
            "active_alerts": active_alerts,
            "critical_alerts": critical_alerts,
            "low_stock_items": low_stock_items,
            "upcoming_maintenance": upcoming_maintenance,
            "avg_quality_score": round(float(avg_quality), 2),
            "high_risk_predictions": high_risk_predictions,
        },
        "shift_production": shift_stats,
        "machine_status_breakdown": machine_status_breakdown,
        "recent_alerts": [
            {
                "id": a.id,
                "alert_code": a.alert_code,
                "title": a.title,
                "severity": a.severity,
                "category": a.category,
                "status": a.status,
                "created_at": a.created_at.isoformat(),
            }
            for a in recent_alerts
        ],
    }
