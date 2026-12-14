from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Inventory, Supplier, User
from app.schemas.domain import InventoryCreate, InventoryOut, InventoryUpdate

router = APIRouter(prefix="/inventory", tags=["Inventory"])


@router.get("", response_model=List[InventoryOut])
def list_inventory(
    category: Optional[str] = Query(None),
    status_filter: Optional[str] = Query(None, alias="status"),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Inventory)
    if category and category != "All":
        q = q.filter(Inventory.category == category)
    if status_filter and status_filter != "All":
        q = q.filter(Inventory.status == status_filter)
    return q.order_by(Inventory.id.asc()).limit(limit).all()


@router.get("/suppliers")
def list_suppliers(
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    sups = db.query(Supplier).limit(50).all()
    return [
        {
            "id": s.id,
            "supplier_code": s.supplier_code,
            "name": s.name,
            "country": s.country,
            "lead_time_days": s.lead_time_days,
            "reliability_score": s.reliability_score,
            "status": s.status,
        }
        for s in sups
    ]


@router.post("", response_model=InventoryOut, status_code=status.HTTP_201_CREATED)
def create_inventory(
    payload: InventoryCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Supervisor"])),
):
    if db.query(Inventory).filter(Inventory.material_code == payload.material_code).first():
        raise HTTPException(status_code=400, detail="Material code already exists")
    item = Inventory(**payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{item_id}", response_model=InventoryOut)
def update_inventory(
    item_id: int,
    payload: InventoryUpdate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Supervisor"])),
):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    for k, v in payload.model_dump(exclude_unset=True).items():
        setattr(item, k, v)
    if item.current_stock < item.min_threshold * 0.5:
        item.status = "Critical Shortage"
    elif item.current_stock < item.min_threshold:
        item.status = "Low Stock"
    else:
        item.status = "Adequate"
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_inventory(
    item_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager"])),
):
    item = db.query(Inventory).filter(Inventory.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory item not found")
    db.delete(item)
    db.commit()
