from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Literal
from datetime import datetime
from app.models.common import PyObjectId

class Message(BaseModel):
    sender: Literal["customer", "agent", "system"]
    content: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    platform_message_id: Optional[str] = None # ID from the external platform
    attachments: List[str] = [] # URLs to images/files
    media_url: Optional[str] = None # Direct URL for IG media (images/videos)
    thumbnail_url: Optional[str] = None # Thumbnail for IG videos
    reactions: List[dict] = [] # Stores [{emoji, sender_id, timestamp}]
    is_read: bool = False

class Conversation(Document):
    platform: Literal["whatsapp", "instagram", "facebook", "tiktok"]
    external_id: str # The ID of the chat/user on the platform (e.g. PSID, WA Phone)
    customer_name: Optional[str] = "Unknown Customer"
    customer_username: Optional[str] = None # Instagram username
    customer_avatar: Optional[str] = None
    last_message: Optional[str] = None
    last_message_at: datetime = Field(default_factory=datetime.utcnow)
    is_open: bool = True
    unread_count: int = 0
    status: Literal["inquiry", "negotiating", "conversion", "fulfilled"] = "inquiry"
    messages: List[Message] = [] # Embedding messages for simplicity in this MVP
    owner_id: str  # User ID who owns this conversation

    class Settings:
        name = "conversations"

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "platform": "instagram",
                "external_id": "123456789",
                "customer_name": "Jane Doe",
                "last_message": "Hello, is this available?",
                "is_open": True,
                "messages": [
                    {
                        "sender": "customer",
                        "content": "Hello, is this available?",
                        "timestamp": "2023-10-27T10:00:00Z"
                    }
                ]
            }
        }
    )
