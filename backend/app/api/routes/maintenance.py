from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Maintenance, User, Workforce
from app.schemas.domain import MaintenanceCreate, MaintenanceOut, MaintenanceUpdate

router = APIRouter(prefix="/maintenance", tags=["Maintenance"])


@router.get("", response_model=List[MaintenanceOut])
def list_maintenance(
    status_filter: Optional[str] = Query(None, alias="status"),
    priority: Optional[str] = Query(None),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Maintenance)
    if status_filter and status_filter != "All":
        q = q.filter(Maintenance.status == status_filter)
    if priority and priority != "All":
        q = q.filter(Maintenance.priority == priority)
    return q.order_by(Maintenance.scheduled_date.desc()).limit(limit).all()


@router.get("/technicians")
def list_technicians(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    techs = db.query(Workforce).limit(50).all()
    return [
        {
            "id": t.id,
            "employee_id": t.employee_id,
            "full_name": t.full_name,
            "role": t.role,
            "shift": t.shift,
            "availability_status": t.availability_status,
        }
        for t in techs
    ]


@router.post("", response_model=MaintenanceOut, status_code=status.HTTP_201_CREATED)
def create_maintenance(
    payload: MaintenanceCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Engineer"])),
):
    if db.query(Maintenance).filter(Maintenance.ticket_code == payload.ticket_code).first():
        raise HTTPException(status_code=400, detail="Ticket code already exists")
    item = Maintenance(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{maintenance_id}", response_model=MaintenanceOut)
def update_maintenance(
    maintenance_id: int,
    payload: MaintenanceUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Engineer"])),
):
    item = db.query(Maintenance).filter(Maintenance.id == maintenance_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Maintenance record not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    if payload.status == "Completed" and item.completed_date is None:
        item.completed_date = datetime.utcnow()
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{maintenance_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_maintenance(
    maintenance_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager"])),
):
    item = db.query(Maintenance).filter(Maintenance.id == maintenance_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Maintenance record not found")
    db.delete(item)
    db.commit()
