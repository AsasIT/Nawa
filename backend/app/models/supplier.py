from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional, List
from datetime import datetime

class SocialLink(BaseModel):
    platform: str
    url: str

class Location(BaseModel):
    address: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class Supplier(Document):
    name: str  # English Name
    name_ar: Optional[str] = None
    status: str = "active" # active, inactive
    rating: int = 0 # 0-5
    
    # Contact
    contact_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    social_links: List[SocialLink] = []
    
    # Logistics
    location: Optional[Location] = None
    
    # Docs & Notes
    documents: List[str] = []
    notes: Optional[str] = None
    
    # Deprecated / Optional
    category: Optional[str] = None
    code: Optional[str] = None
    payment_terms: Optional[str] = None
    currency: str = "USD"
    
    created_at: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str  # User ID who owns this supplier
    
    class Settings:
        name = "suppliers"

class SupplierCreate(BaseModel):
    name: str
    name_ar: Optional[str] = None
    status: str = "active"
    rating: int = 0
    contact_name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    social_links: List[SocialLink] = []
    location: Optional[Location] = None
    documents: List[str] = []
    notes: Optional[str] = None
    # Legacy support
    category: Optional[str] = None
    payment_terms: Optional[str] = None
    currency: str = "USD"
