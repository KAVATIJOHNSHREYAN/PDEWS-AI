from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


# --- Machine ---
class MachineBase(BaseModel):
    machine_code: str
    name: str
    machine_type: str
    line: str
    location: str
    temperature: float = 65.0
    pressure: float = 100.0
    vibration: float = 1.2
    runtime_hours: float = 0.0
    downtime_hours: float = 0.0
    status: str = "Running"
    health_score: float = 92.0


class MachineCreate(MachineBase):
    pass


class MachineUpdate(BaseModel):
    name: Optional[str] = None
    line: Optional[str] = None
    location: Optional[str] = None
    temperature: Optional[float] = None
    pressure: Optional[float] = None
    vibration: Optional[float] = None
    status: Optional[str] = None
    health_score: Optional[float] = None


class MachineOut(MachineBase):
    id: int
    last_maintenance_at: Optional[datetime] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Production ---
class ProductionBase(BaseModel):
    order_code: str
    machine_id: int
    product_name: str
    shift: str
    target_units: int
    actual_units: int
    efficiency_pct: float
    status: str = "In Progress"
    scheduled_start: datetime
    scheduled_end: datetime


class ProductionCreate(ProductionBase):
    pass


class ProductionOut(ProductionBase):
    id: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Maintenance ---
class MaintenanceBase(BaseModel):
    ticket_code: str
    machine_id: int
    technician_id: Optional[int] = None
    maintenance_type: str
    description: str
    scheduled_date: datetime
    cost: float = 0.0
    status: str = "Scheduled"
    priority: str = "Medium"


class MaintenanceCreate(MaintenanceBase):
    pass


class MaintenanceUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    cost: Optional[float] = None
    completed_date: Optional[datetime] = None


class MaintenanceOut(MaintenanceBase):
    id: int
    completed_date: Optional[datetime] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Inventory ---
class InventoryBase(BaseModel):
    material_code: str
    name: str
    category: str
    current_stock: float
    min_threshold: float
    unit: str = "kg"
    unit_cost: float = 10.0
    supplier_id: Optional[int] = None
    status: str = "Adequate"


class InventoryCreate(InventoryBase):
    pass


class InventoryUpdate(BaseModel):
    current_stock: Optional[float] = None
    min_threshold: Optional[float] = None
    status: Optional[str] = None


class InventoryOut(InventoryBase):
    id: int
    last_restocked_at: Optional[datetime] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Quality ---
class QualityBase(BaseModel):
    inspection_code: str
    production_id: int
    machine_id: int
    inspector_id: Optional[int] = None
    sample_size: int
    defects_found: int
    scrap_rate: float
    quality_score: float
    result: str
    notes: Optional[str] = None


class QualityCreate(QualityBase):
    pass


class QualityOut(QualityBase):
    id: int
    inspected_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Alert ---
class AlertOut(BaseModel):
    id: int
    alert_code: str
    title: str
    message: str
    severity: str
    category: str
    machine_id: Optional[int] = None
    is_acknowledged: bool
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Prediction ---
class PredictionRequest(BaseModel):
    machine_id: int
    temperature: Optional[float] = None
    pressure: Optional[float] = None
    vibration: Optional[float] = None
    runtime_hours: Optional[float] = None
    downtime_hours: Optional[float] = None


class PredictionOut(BaseModel):
    id: int
    prediction_code: str
    machine_id: int
    failure_probability: float
    risk_level: str
    predicted_health_score: float
    root_cause: str
    recommendation: str
    model_version: str
    predicted_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Report ---
class ReportCreate(BaseModel):
    title: str
    report_type: str = "Daily"


class ReportOut(BaseModel):
    id: int
    report_code: str
    title: str
    report_type: str
    generated_by: Optional[int] = None
    summary: str
    total_production: int
    avg_efficiency: float
    avg_health_score: float
    critical_alerts_count: int
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
