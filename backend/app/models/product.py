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
    images: List[str] = []

class Product(Document):
    name: str
    description: Optional[str] = None
    
    # Pricing & Tax
    price: float # Sales Price
    price_currency: str = "USD"
    cost_price: Optional[float] = None
    cost_price_currency: str = "USD"
    tax_rate: Optional[str] = None # e.g. "VAT 15%"
    
    # Inventory
    is_service: bool = False
    stock_quantity: int = 0
    min_quantity: int = 0
    unit: Optional[str] = None # e.g. "kg", "pcs"
    auto_track_inventory: bool = True
    
    # Organization
    category: Optional[str] = None
    supplier: Optional[str] = None
    account: Optional[str] = None # Accounting code
    
    # Identifiers
    item_site: Optional[str] = None
    item_code: Optional[str] = None
    item_type: Optional[str] = None
    supplier_ref: Optional[str] = None
    internal_ref: Optional[str] = None
    barcode: Optional[str] = None
    barcode_format: Optional[str] = None
    
    # Features
    loyalty_points: Optional[int] = 0
    is_aliphia_shop: bool = False # Integration toggle
    
    images: List[str] = []
    variants: List[Variant] = []
    created_at: datetime = Field(default_factory=datetime.utcnow)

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
                "is_service": False,
                "supplier": "Acme Corp",
                "currency": "SAR"
            }
        }
    )

class ProductCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    price_currency: str = "USD"
    cost_price: Optional[float] = None
    cost_price_currency: str = "USD"
    tax_rate: Optional[str] = None
    is_service: bool = False
    stock_quantity: int = 0
    min_quantity: int = 0
    unit: Optional[str] = None
    auto_track_inventory: bool = True
    category: Optional[str] = None
    supplier: Optional[str] = None
    account: Optional[str] = None
    item_site: Optional[str] = None
    item_code: Optional[str] = None
    item_type: Optional[str] = None
    supplier_ref: Optional[str] = None
    internal_ref: Optional[str] = None
    barcode: Optional[str] = None
    barcode_format: Optional[str] = None
    loyalty_points: Optional[int] = 0
    is_aliphia_shop: bool = False
    images: List[str] = []
    variants: List[Variant] = []
