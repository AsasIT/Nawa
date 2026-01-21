from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from bson import ObjectId
from app.models.common import PyObjectId

class Variant(BaseModel):
    size: Optional[str] = None
    color: Optional[str] = None
    stock: int = 0
    sku: Optional[str] = None

class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    images: List[str] = []
    variants: List[Variant] = []

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: Optional[PyObjectId] = Field(default_factory=PyObjectId, alias="_id")

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
    )
