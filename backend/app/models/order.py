from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime
from app.models.common import PyObjectId

class OrderItem(BaseModel):
    product_id: str
    variant_sku: Optional[str] = None
    quantity: int
    price: float

class Order(Document):
    customer_info: Dict[str, Any] # e.g. {"name": "John", "phone": "123"}
    items: List[OrderItem]
    total_amount: float
    status: str = "pending" # pending, approved, refused, shipped
    created_at: datetime = Field(default_factory=datetime.utcnow)
    source: Optional[str] = None # Facebook, Instagram, etc.
    note: Optional[str] = None
    owner_id: str  # User ID who owns this order

    class Settings:
        name = "orders"

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "customer_info": {"name": "Jane Doe", "phone": "+1234567890"},
                "items": [{"product_id": "123", "quantity": 1, "price": 29.99}],
                "total_amount": 29.99,
                "status": "pending"
            }
        }
    )

class OrderCreate(BaseModel):
    customer_info: Dict[str, Any]
    items: List[OrderItem]
    total_amount: float
    source: Optional[str] = None
    note: Optional[str] = None
    status: str = "pending"
