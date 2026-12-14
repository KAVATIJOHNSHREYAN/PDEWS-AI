from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Production, User
from app.schemas.domain import ProductionCreate, ProductionOut

router = APIRouter(prefix="/production", tags=["Production"])


@router.get("", response_model=List[ProductionOut])
def list_production(
    shift: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Production)
    if shift and shift != "All":
        q = q.filter(Production.shift == shift)
    if status_filter and status_filter != "All":
        q = q.filter(Production.status == status_filter)
    return q.order_by(Production.scheduled_start.desc()).limit(limit).all()


@router.post("", response_model=ProductionOut, status_code=status.HTTP_201_CREATED)
def create_production(
    payload: ProductionCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Supervisor"])),
):
    if db.query(Production).filter(Production.order_code == payload.order_code).first():
        raise HTTPException(status_code=400, detail="Order code already exists")
    order = Production(**payload.model_dump())
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_production(
    order_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager"])),
):
    order = db.query(Production).filter(Production.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Production order not found")
    db.delete(order)
    db.commit()
