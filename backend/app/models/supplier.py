from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional, List
from datetime import datetime

class Supplier(Document):
    name: str
    contact_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    website: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str  # User ID who owns this supplier
    
    class Settings:
        name = "suppliers"

class SupplierCreate(BaseModel):
    name: str
    contact_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    website: Optional[str] = None
