from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional
from datetime import datetime

class Warehouse(Document):
    name: str
    address: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "warehouses"

class WarehouseCreate(BaseModel):
    name: str
    address: Optional[str] = None
