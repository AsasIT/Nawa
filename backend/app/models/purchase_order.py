from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional, List
from datetime import datetime
from enum import Enum

class PurchaseOrderStatus(str, Enum):
    DRAFT = "draft"
    ORDERED = "ordered"
    ON_DELIVERY = "on_delivery"
    ARRIVED = "arrived"
    IN_STOCK = "in_stock"
    CANCELLED = "cancelled"

class PurchaseOrderItem(BaseModel):
    product_id: str
    variant_sku: Optional[str] = None
    quantity: int
    cost_price: float
    received_quantity: int = 0

class PurchaseOrder(Document):
    supplier_id: str
    warehouse_id: Optional[str] = None # Where to stock
    items: List[PurchaseOrderItem] = []
    status: PurchaseOrderStatus = PurchaseOrderStatus.DRAFT
    expected_delivery: Optional[datetime] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str  # User ID who owns this purchase order
    
    class Settings:
        name = "purchase_orders"

class PurchaseOrderCreate(BaseModel):
    supplier_id: str
    warehouse_id: Optional[str] = None
    items: List[PurchaseOrderItem] = []
    expected_delivery: Optional[datetime] = None
    notes: Optional[str] = None
