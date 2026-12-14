from datetime import datetime
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.core.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=False, index=True)
    full_name = Column(String(120), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(30), nullable=False, default="Supervisor")  # Admin, Manager, Engineer, Supervisor
    department = Column(String(80), nullable=False, default="Operations")
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    reports = relationship("Report", back_populates="author")


class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    supplier_code = Column(String(30), unique=True, nullable=False, index=True)
    name = Column(String(120), nullable=False)
    contact_email = Column(String(120), nullable=False)
    lead_time_days = Column(Integer, nullable=False, default=7)
    reliability_score = Column(Float, nullable=False, default=95.0)
    country = Column(String(60), nullable=False, default="USA")
    status = Column(String(30), nullable=False, default="Active")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    inventory_items = relationship("Inventory", back_populates="supplier")


class Workforce(Base):
    __tablename__ = "workforce"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String(30), unique=True, nullable=False, index=True)
    full_name = Column(String(120), nullable=False)
    role = Column(String(60), nullable=False)
    shift = Column(String(20), nullable=False)  # Morning, Afternoon, Night
    department = Column(String(80), nullable=False)
    skill_level = Column(String(30), nullable=False, default="Senior")
    availability_status = Column(String(30), nullable=False, default="Available")  # Available, On Shift, On Leave
    attendance_rate = Column(Float, nullable=False, default=96.0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    maintenance_tasks = relationship("Maintenance", back_populates="technician")
    quality_inspections = relationship("Quality", back_populates="inspector")


class Machine(Base):
    __tablename__ = "machines"

    id = Column(Integer, primary_key=True, index=True)
    machine_code = Column(String(30), unique=True, nullable=False, index=True)
    name = Column(String(120), nullable=False)
    machine_type = Column(String(60), nullable=False)
    line = Column(String(40), nullable=False, index=True)
    location = Column(String(80), nullable=False)
    temperature = Column(Float, nullable=False, default=65.0)
    pressure = Column(Float, nullable=False, default=100.0)
    vibration = Column(Float, nullable=False, default=1.2)
    runtime_hours = Column(Float, nullable=False, default=0.0)
    downtime_hours = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="Running", index=True)  # Running, Warning, Critical, Maintenance, Offline
    health_score = Column(Float, nullable=False, default=92.0)
    last_maintenance_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    production_orders = relationship("Production", back_populates="machine", cascade="all, delete-orphan")
    maintenance_records = relationship("Maintenance", back_populates="machine", cascade="all, delete-orphan")
    quality_records = relationship("Quality", back_populates="machine", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="machine")
    predictions = relationship("Prediction", back_populates="machine", cascade="all, delete-orphan")


class Production(Base):
    __tablename__ = "production"

    id = Column(Integer, primary_key=True, index=True)
    order_code = Column(String(30), unique=True, nullable=False, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id", ondelete="CASCADE"), nullable=False, index=True)
    product_name = Column(String(120), nullable=False)
    shift = Column(String(20), nullable=False, index=True)
    target_units = Column(Integer, nullable=False)
    actual_units = Column(Integer, nullable=False)
    efficiency_pct = Column(Float, nullable=False)
    status = Column(String(30), nullable=False, default="In Progress", index=True)  # Completed, In Progress, Delayed, Halted
    scheduled_start = Column(DateTime, nullable=False)
    scheduled_end = Column(DateTime, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    machine = relationship("Machine", back_populates="production_orders")
    quality_records = relationship("Quality", back_populates="production_order")


class Maintenance(Base):
    __tablename__ = "maintenance"

    id = Column(Integer, primary_key=True, index=True)
    ticket_code = Column(String(30), unique=True, nullable=False, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id", ondelete="CASCADE"), nullable=False, index=True)
    technician_id = Column(Integer, ForeignKey("workforce.id", ondelete="SET NULL"), nullable=True, index=True)
    maintenance_type = Column(String(40), nullable=False)  # Preventive, Corrective, Predictive
    description = Column(Text, nullable=False)
    scheduled_date = Column(DateTime, nullable=False, index=True)
    completed_date = Column(DateTime, nullable=True)
    cost = Column(Float, nullable=False, default=0.0)
    status = Column(String(30), nullable=False, default="Scheduled", index=True)  # Scheduled, In Progress, Completed, Overdue
    priority = Column(String(20), nullable=False, default="Medium")  # Low, Medium, High, Critical
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    machine = relationship("Machine", back_populates="maintenance_records")
    technician = relationship("Workforce", back_populates="maintenance_tasks")


class Inventory(Base):
    __tablename__ = "inventory"

    id = Column(Integer, primary_key=True, index=True)
    material_code = Column(String(30), unique=True, nullable=False, index=True)
    name = Column(String(120), nullable=False)
    category = Column(String(60), nullable=False, index=True)
    current_stock = Column(Float, nullable=False)
    min_threshold = Column(Float, nullable=False)
    unit = Column(String(20), nullable=False, default="kg")
    unit_cost = Column(Float, nullable=False, default=10.0)
    supplier_id = Column(Integer, ForeignKey("suppliers.id", ondelete="SET NULL"), nullable=True, index=True)
    status = Column(String(30), nullable=False, default="Adequate", index=True)  # Adequate, Low Stock, Critical Shortage
    last_restocked_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    supplier = relationship("Supplier", back_populates="inventory_items")


class Quality(Base):
    __tablename__ = "quality"

    id = Column(Integer, primary_key=True, index=True)
    inspection_code = Column(String(30), unique=True, nullable=False, index=True)
    production_id = Column(Integer, ForeignKey("production.id", ondelete="CASCADE"), nullable=False, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id", ondelete="CASCADE"), nullable=False, index=True)
    inspector_id = Column(Integer, ForeignKey("workforce.id", ondelete="SET NULL"), nullable=True)
    sample_size = Column(Integer, nullable=False)
    defects_found = Column(Integer, nullable=False)
    scrap_rate = Column(Float, nullable=False)
    quality_score = Column(Float, nullable=False)
    result = Column(String(30), nullable=False, index=True)  # Pass, Warning, Fail
    notes = Column(Text, nullable=True)
    inspected_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    production_order = relationship("Production", back_populates="quality_records")
    machine = relationship("Machine", back_populates="quality_records")
    inspector = relationship("Workforce", back_populates="quality_inspections")


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_code = Column(String(30), unique=True, nullable=False, index=True)
    title = Column(String(160), nullable=False)
    message = Column(Text, nullable=False)
    severity = Column(String(20), nullable=False, index=True)  # Critical, Warning, Success, Info
    category = Column(String(40), nullable=False, index=True)  # Machine, Production, Inventory, Quality, Maintenance, AI
    machine_id = Column(Integer, ForeignKey("machines.id", ondelete="SET NULL"), nullable=True, index=True)
    is_acknowledged = Column(Boolean, default=False, nullable=False)
    status = Column(String(30), default="Active", nullable=False, index=True)  # Active, Acknowledged, Resolved
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    machine = relationship("Machine", back_populates="alerts")


class Prediction(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    prediction_code = Column(String(30), unique=True, nullable=False, index=True)
    machine_id = Column(Integer, ForeignKey("machines.id", ondelete="CASCADE"), nullable=False, index=True)
    failure_probability = Column(Float, nullable=False)
    risk_level = Column(String(20), nullable=False, index=True)  # Low, Medium, High, Critical
    predicted_health_score = Column(Float, nullable=False)
    root_cause = Column(String(255), nullable=False)
    recommendation = Column(Text, nullable=False)
    model_version = Column(String(30), nullable=False, default="rf-v1.0")
    predicted_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    machine = relationship("Machine", back_populates="predictions")


class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    report_code = Column(String(30), unique=True, nullable=False, index=True)
    title = Column(String(160), nullable=False)
    report_type = Column(String(30), nullable=False, index=True)  # Daily, Weekly, Monthly
    generated_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    summary = Column(Text, nullable=False)
    total_production = Column(Integer, nullable=False, default=0)
    avg_efficiency = Column(Float, nullable=False, default=0.0)
    avg_health_score = Column(Float, nullable=False, default=0.0)
    critical_alerts_count = Column(Integer, nullable=False, default=0)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False, index=True)

    author = relationship("User", back_populates="reports")


Index("ix_machine_status_line", Machine.status, Machine.line)
Index("ix_alert_severity_status", Alert.severity, Alert.status)
