from typing import Optional
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user
from app.models.models import User, Workforce

router = APIRouter(prefix="/workforce", tags=["Workforce"])


@router.get("")
def list_workforce(
    shift: Optional[str] = Query(None),
    availability: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Workforce)
    if shift and shift != "All":
        q = q.filter(Workforce.shift == shift)
    if availability and availability != "All":
        q = q.filter(Workforce.availability_status == availability)
    rows = q.order_by(Workforce.id.asc()).limit(limit).all()
    return [
        {
            "id": w.id,
            "employee_id": w.employee_id,
            "full_name": w.full_name,
            "role": w.role,
            "shift": w.shift,
            "department": w.department,
            "skill_level": w.skill_level,
            "availability_status": w.availability_status,
            "attendance_rate": w.attendance_rate,
        }
        for w in rows
    ]
