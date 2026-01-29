from beanie import Document
from pydantic import Field
from typing import Optional
from datetime import datetime

class Organization(Document):
    name: str
    owner_id: str  # User ID who owns this organization
    category: Optional[str] = None # e.g. "Electronics", "FMCG" 
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class Settings:
        name = "organizations"
