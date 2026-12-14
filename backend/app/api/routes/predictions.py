from datetime import datetime
from typing import List, Optional
import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.ai.predictor import predictor
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import Alert, Machine, Prediction, User
from app.schemas.domain import PredictionOut, PredictionRequest

router = APIRouter(prefix="/predictions", tags=["AI Predictions"])


@router.get("", response_model=List[PredictionOut])
def list_predictions(
    risk_level: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Prediction)
    if risk_level and risk_level != "All":
        q = q.filter(Prediction.risk_level == risk_level)
    return q.order_by(Prediction.predicted_at.desc()).limit(limit).all()


@router.get("/model-info")
def get_model_info(_current_user: User = Depends(get_current_user)):
    return {
        "model_version": predictor.model_version,
        "accuracy": predictor.accuracy,
        "algorithm": "RandomForestClassifier + GradientBoostingRegressor",
        "features": [
            "temperature",
            "pressure",
            "vibration",
            "runtime_hours",
            "downtime_hours",
        ],
    }


@router.post("/run", response_model=PredictionOut)
def run_prediction(
    payload: PredictionRequest,
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    machine = db.query(Machine).filter(Machine.id == payload.machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")

    temp = payload.temperature if payload.temperature is not None else machine.temperature
    press = payload.pressure if payload.pressure is not None else machine.pressure
    vib = payload.vibration if payload.vibration is not None else machine.vibration
    runtime = payload.runtime_hours if payload.runtime_hours is not None else machine.runtime_hours
    downtime = payload.downtime_hours if payload.downtime_hours is not None else machine.downtime_hours

    res = predictor.predict(temp, press, vib, runtime, downtime)
    code = f"PRD-AI-{uuid.uuid4().hex[:6].upper()}"

    pred = Prediction(
        prediction_code=code,
        machine_id=machine.id,
        failure_probability=res["failure_probability"],
        risk_level=res["risk_level"],
        predicted_health_score=res["predicted_health_score"],
        root_cause=res["root_cause"],
        recommendation=res["recommendation"],
        model_version=res["model_version"],
        predicted_at=datetime.utcnow(),
    )
    db.add(pred)

    if res["risk_level"] in ("High", "Critical"):
        alert = Alert(
            alert_code=f"ALT-{uuid.uuid4().hex[:6].upper()}",
            title=f"AI {res['risk_level']} Risk on {machine.machine_code}",
            message=f"{res['root_cause']}. Action: {res['recommendation']}",
            severity="Critical" if res["risk_level"] == "Critical" else "Warning",
            category="AI",
            machine_id=machine.id,
            is_acknowledged=False,
            status="Active",
        )
        db.add(alert)

    db.commit()
    db.refresh(pred)
    return pred
