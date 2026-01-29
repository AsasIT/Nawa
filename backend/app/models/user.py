from beanie import Document
from pydantic import EmailStr, Field, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime
from app.models.common import PyObjectId

class User(Document):
    email: Optional[EmailStr] = None
    hashed_password: str
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    two_factor_enabled: bool = False
    is_active: bool = True
    is_superuser: bool = False
    is_verified: bool = False
    phone_number: Optional[str] = None
    verification_code: Optional[str] = None
    verification_code_expires_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    check_social_accounts: List[Dict[str, Any]] = []

    class Settings:
        name = "users"

    model_config = ConfigDict(
        populate_by_name=True,
        arbitrary_types_allowed=True,
        json_schema_extra={
            "example": {
                "email": "user@example.com",
                "full_name": "John Doe",
                "is_active": True,
            }
        }
    )

from pydantic import BaseModel

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: Optional[str] = None
    is_active: bool = True
    is_superuser: bool = False

class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    avatar_url: Optional[str] = None
    # email update excluded for simplicity

class PasswordChange(BaseModel):
    current_password: str
    new_password: str

class UserInDB(User):
    pass
