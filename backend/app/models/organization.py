from beanie import Document
from pydantic import Field, BaseModel
from typing import Optional
from datetime import datetime

class Organization(Document):
    name: str
    owner_id: str  # User ID who owns this organization
    category: Optional[str] = None # e.g. "Electronics", "FMCG" 
    created_at: datetime = Field(default_factory=datetime.utcnow)
    
    class SocialChannel(BaseModel):
        platform: str  # "instagram", "facebook", "whatsapp", "tiktok"
        channel_id: Optional[str] = None  # Authoritative ID (from webhook entry[0].id)
        account_id: Optional[str] = None  # Public/API ID (from /me API)
        encrypted_access_token: str
        name: str
        connected_at: datetime = Field(default_factory=datetime.utcnow)
        status: str = "active"  # active, disconnected, expired
        token_expires_at: Optional[datetime] = None

    channels: list[SocialChannel] = Field(default_factory=list) # Stores linked accounts like Instagram, etc.
    
    class Settings:
        name = "organizations"
