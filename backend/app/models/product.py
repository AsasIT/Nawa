from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime
from app.models.common import PyObjectId
from enum import Enum

class VisibilityStatus(str, Enum):
    PRIVATE = "Private"
    MARKET_READY = "Market-Ready"
    STOREFRONT = "Storefront"

class Variant(BaseModel):
    size: Optional[str] = None
    color: Optional[str] = None
    stock: int = 0
    sku: Optional[str] = None
    barcode: Optional[str] = None
    barcode_format: str = "CODE128"
    warehouse_id: Optional[str] = None
    images: List[str] = []
    track_stock: bool = True

class Product(Document):
    name: str
    name_ar: Optional[str] = None  # Arabic name
    description: Optional[str] = None
    
    # Pricing & Tax
    price: float # Sales Price
    price_currency: str = "USD"
    cost_price: Optional[float] = None
    cost_price_currency: str = "USD"
    
    # Inventory
    stock_quantity: int = 0
    auto_track_inventory: bool = True
    
    # Organization
    category: Optional[str] = None
    supplier: Optional[str] = None
    
    # Identifiers
    item_code: Optional[str] = None
    barcode: Optional[str] = None
    barcode_format: Optional[str] = None
    
    # Features
    visibility_status: VisibilityStatus = VisibilityStatus.PRIVATE
    
    images: List[str] = []
    variants: List[Variant] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str  # User ID who owns this product

    class Settings:
        name = "products"

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "name": "Premium T-Shirt",
                "price": 29.99,
                "cost_price": 10.50,
                "stock_quantity": 100,
                "category": "Clothing",
                "supplier": "Acme Corp",
                "currency": "SAR"
            }
        }
    )

class ProductCreate(BaseModel):
    name: str
    name_ar: Optional[str] = None
    description: Optional[str] = None
    price: float
    price_currency: str = "USD"
    cost_price: Optional[float] = None
    cost_price_currency: str = "USD"
    stock_quantity: int = 0
    auto_track_inventory: bool = True
    category: Optional[str] = None
    supplier: Optional[str] = None
    item_code: Optional[str] = None
    barcode: Optional[str] = None
    barcode_format: Optional[str] = None
    visibility_status: VisibilityStatus = VisibilityStatus.PRIVATE
    images: List[str] = []
    variants: List[Variant] = []

