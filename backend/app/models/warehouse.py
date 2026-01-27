from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional
from datetime import datetime

class Warehouse(Document):
    name: str
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str  # User ID who owns this warehouse
    
    class Settings:
        name = "warehouses"

class WarehouseCreate(BaseModel):
    name: str
    address: Optional[str] = None
