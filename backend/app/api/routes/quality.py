from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import get_current_user, require_roles
from app.models.models import Quality, User
from app.schemas.domain import QualityCreate, QualityOut

router = APIRouter(prefix="/quality", tags=["Quality"])


@router.get("", response_model=List[QualityOut])
def list_quality(
    result_filter: Optional[str] = Query(None, alias="result"),
    limit: int = Query(100, le=500),
    db: Session = Depends(get_db),
    _current_user: User = Depends(get_current_user),
):
    q = db.query(Quality)
    if result_filter and result_filter != "All":
        q = q.filter(Quality.result == result_filter)
    return q.order_by(Quality.inspected_at.desc()).limit(limit).all()


@router.post("", response_model=QualityOut, status_code=status.HTTP_201_CREATED)
def create_quality(
    payload: QualityCreate,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager", "Engineer", "Supervisor"])),
):
    if db.query(Quality).filter(Quality.inspection_code == payload.inspection_code).first():
        raise HTTPException(status_code=400, detail="Inspection code already exists")
    record = Quality(**payload.model_dump())
    db.add(record)
    db.commit()
    db.refresh(record)
    return record


@router.delete("/{quality_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_quality(
    quality_id: int,
    db: Session = Depends(get_db),
    _current_user: User = Depends(require_roles(["Admin", "Manager"])),
):
    record = db.query(Quality).filter(Quality.id == quality_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Quality record not found")
    db.delete(record)
    db.commit()
