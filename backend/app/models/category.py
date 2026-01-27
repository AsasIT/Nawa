from beanie import Document
from pydantic import Field
from typing import Optional

class Category(Document):
    name: str
    parent_id: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None
    owner_id: str  # User ID who owns this category
    
    class Settings:
        name = "categories"

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Men's Clothing",
                "parent_id": "60f1b5b5b5b5b5b5b5b5b5b5",
                "description": "All clothing for men",
            }
        }

from pydantic import BaseModel

class CategoryCreate(BaseModel):
    name: str
    parent_id: Optional[str] = None
    description: Optional[str] = None
    image: Optional[str] = None

