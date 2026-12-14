import random
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Machine, User
from app.schemas.domain import MachineCreate, MachineOut, MachineUpdate

router = APIRouter(prefix="/machines", tags=["Machines"])


@router.get("", response_model=List[MachineOut])
def list_machines(
    search: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    line: Optional[str] = Query(None),
    sort_by: str = Query("id"),
    sort_dir: str = Query("asc"),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Machine)
    if search:
        like = f"%{search}%"
        q = q.filter(
            (Machine.machine_code.ilike(like))
            | (Machine.name.ilike(like))
            | (Machine.machine_type.ilike(like))
        )
    if status_filter and status_filter != "All":
        q = q.filter(Machine.status == status_filter)
    if line and line != "All":
        q = q.filter(Machine.line == line)

    sort_col = getattr(Machine, sort_by, Machine.id)
    q = q.order_by(sort_col.desc() if sort_dir == "desc" else sort_col.asc())
    return q.limit(limit).all()


@router.post("", response_model=MachineOut, status_code=status.HTTP_201_CREATED)
def create_machine(
    payload: MachineCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Engineer"])),
):
    if db.query(Machine).filter(Machine.machine_code == payload.machine_code).first():
        raise HTTPException(status_code=400, detail="Machine code already exists")
    machine = Machine(**payload.model_dump())
    db.add(machine)
    db.commit()
    db.refresh(machine)
    return machine


@router.put("/{machine_id}", response_model=MachineOut)
def update_machine(
    machine_id: int,
    payload: MachineUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Engineer"])),
):
    machine = db.query(Machine).filter(Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(machine, k, v)
    db.commit()
    db.refresh(machine)
    return machine


@router.post("/simulate-telemetry", response_model=List[MachineOut])
def simulate_live_telemetry(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    machines = db.query(Machine).limit(25).all()
    for m in machines:
        m.temperature = round(max(45.0, min(115.0, m.temperature + random.uniform(-1.5, 1.5))), 2)
        m.pressure = round(max(80.0, min(170.0, m.pressure + random.uniform(-2.0, 2.0))), 2)
        m.vibration = round(max(0.2, min(9.5, m.vibration + random.uniform(-0.2, 0.2))), 2)
        m.health_score = round(
            max(10.0, min(99.9, 100.0 - max(0, m.temperature - 65) * 0.7 - m.vibration * 4.2)),
            2,
        )
        if m.health_score < 45:
            m.status = "Critical"
        elif m.health_score < 70:
            m.status = "Warning"
        elif m.status in ("Critical", "Warning"):
            m.status = "Running"
    db.commit()
    return machines


@router.delete("/{machine_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_machine(
    machine_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager"])),
):
    machine = db.query(Machine).filter(Machine.id == machine_id).first()
    if not machine:
        raise HTTPException(status_code=404, detail="Machine not found")
    db.delete(machine)
    db.commit()
