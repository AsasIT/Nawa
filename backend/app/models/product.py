from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime
from app.models.common import PyObjectId

class Variant(BaseModel):
    size: Optional[str] = None
    color: Optional[str] = None
    stock: int = 0
    sku: Optional[str] = None

class Product(Document):
    name: str
    description: Optional[str] = None
    price: float
    cost_price: Optional[float] = None
    stock_quantity: int = 0
    images: List[str] = []
    variants: List[Variant] = []
    category: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "products"

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "name": "T-Shirt",
                "price": 29.99,
                "stock_quantity": 100,
                "category": "Clothing"
            }
        }
    )

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    cost_price: Optional[float] = None
    stock_quantity: int = 0
    images: List[str] = []
    variants: List[Variant] = []
    category: Optional[str] = None
