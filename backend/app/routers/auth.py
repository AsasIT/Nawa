from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from app.core.security import verify_password, create_access_token, get_password_hash
from app.models.user import User, UserCreate
from datetime import timedelta
from app.core.config import settings

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

from datetime import datetime, timedelta
import random
import string
from typing import Optional
from pydantic import BaseModel, EmailStr
from app.services.email import EmailService

# ... imports ...

class VerifyEmailRequest(BaseModel):
    email: str
    code: str

class ResendVerificationRequest(BaseModel):
    email: str

def generate_otp(length=6):
    return ''.join(random.choices(string.digits, k=length))

@router.get("/check-availability")
async def check_availability(email: Optional[str] = None, phone_number: Optional[str] = None):
    if not email and not phone_number:
        raise HTTPException(status_code=400, detail="Email or Phone Number is required")
    
    if email:
        user = await User.find_one(User.email == email)
        if user:
            return {"is_taken": True, "message": "Email is already taken"}
            
    if phone_number:
        user = await User.find_one(User.phone_number == phone_number)
        if user:
            return {"is_taken": True, "message": "Phone number is already taken"}
            
    return {"is_taken": False, "message": "Available"}

@router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user = await User.find_one(User.email == form_data.username)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect password",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Email not verified. Please verify your email first.",
        )

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

from app.models.organization import Organization
from app.models.warehouse import Warehouse

class EliteRegisterRequest(BaseModel):
    # Step 1: Profile
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    password: str
    full_name: str
    
    # Step 2: Business DNA
    organization_name: str
    organization_category: Optional[str] = None
    
    # Step 3: Warehouse Setup (Optional/Background)
    warehouse_name: Optional[str] = "Main Warehouse"
    warehouse_address: Optional[str] = None
    location: Optional[dict] = None

@router.post("/register", response_model=User)
async def register(data: EliteRegisterRequest):
    try:
        if not data.email and not data.phone_number:
            raise HTTPException(status_code=400, detail="Email or Phone Number is required")

        # 1. Check if user exists
        if data.email and await User.find_one(User.email == data.email):
            raise HTTPException(
                status_code=400,
                detail="The user with this email already exists in the system.",
            )
        
        if data.phone_number and await User.find_one(User.phone_number == data.phone_number):
            raise HTTPException(
                status_code=400,
                detail="The user with this phone number already exists in the system.",
            )
        
        hashed_password = get_password_hash(data.password)
        
        # Generate OTP
        otp = generate_otp()
        expires_at = datetime.utcnow() + timedelta(minutes=15)
        
        # 2. Create User
        new_user = User(
            email=data.email,
            hashed_password=hashed_password,
            full_name=data.full_name,
            phone_number=data.phone_number,
            is_active=True,
            is_verified=False,
            verification_code=otp,
            verification_code_expires_at=expires_at
        )
        await new_user.insert()
        
        # 3. Create Organization
        new_org = Organization(
            name=data.organization_name,
            owner_id=str(new_user.id),
            category=data.organization_category
        )
        await new_org.insert()
        
        # 4. Create Initial Warehouse (if provided)
        if data.warehouse_name:
            new_warehouse = Warehouse(
                name=data.warehouse_name,
                address=data.warehouse_address,
                owner_id=str(new_user.id),
                # In a real app, we'd store location too
            )
            await new_warehouse.insert()
        
        # 5. Send Verification Email
        if new_user.email:
            await EmailService.send_verification_email(new_user.email, otp)
        else:
            # TODO: Implement SMS Service
            print(f"DEBUG: SMS Verification Code for {new_user.phone_number}: {otp}")
        
        return new_user
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=400, detail=f"Registration Failed: {str(e)}")

@router.post("/verify-email")
async def verify_email(data: VerifyEmailRequest):
    user = await User.find_one(User.email == data.email)
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.is_verified:
         return {"message": "Email already verified"}
         
    if not user.verification_code or not user.verification_code_expires_at:
        raise HTTPException(status_code=400, detail="No verification pending")
        
    if datetime.utcnow() > user.verification_code_expires_at:
        raise HTTPException(status_code=400, detail="Verification code expired")
        
    if user.verification_code != data.code:
        raise HTTPException(status_code=400, detail="Invalid verification code")
        
    # Success
    user.is_verified = True
    user.verification_code = None
    user.verification_code_expires_at = None
    await user.save()
    
    return {"message": "Email verified successfully"}

@router.post("/resend-verification")
async def resend_verification(data: ResendVerificationRequest):
    user = await User.find_one(User.email == data.email)
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    if user.is_verified:
        return {"message": "Email already verified"}
        
    otp = generate_otp()
    expires_at = datetime.utcnow() + timedelta(minutes=15)
    
    user.verification_code = otp
    user.verification_code_expires_at = expires_at
    await user.save()
    
    await EmailService.send_verification_email(user.email, otp)
    
    return {"message": "Verification code sent"}
