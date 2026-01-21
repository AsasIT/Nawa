from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict, Any
from datetime import datetime
from bson import ObjectId
from app.models.common import PyObjectId

class OrderItem(BaseModel):
    product_id: str
    variant_sku: Optional[str] = None
    quantity: int
    price: float

class OrderBase(BaseModel):
    customer_info: Dict[str, Any] # e.g. {"name": "John", "phone": "123"}
    items: List[OrderItem]
    total_amount: float
    status: str = "pending" # pending, approved, refused, shipped
    note: Optional[str] = None

class OrderCreate(OrderBase):
    pass

class Order(OrderBase):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")
    created_at: datetime = Field(default_factory=datetime.utcnow)

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )
