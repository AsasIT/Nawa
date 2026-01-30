from fastapi import APIRouter, HTTPException, status, Depends, Response, Cookie, Request, BackgroundTasks
from fastapi.responses import JSONResponse
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from app.core.security import verify_password, create_access_token, create_refresh_token, get_password_hash
from app.models.user import User, UserCreate
from datetime import timedelta
import logging
import asyncio
import threading

logger = logging.getLogger(__name__)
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

from jose import jwt
from app.services.instagram import InstagramService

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

    # Dual-Token Strategy
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email, expires_delta=access_token_expires
    )
    
    refresh_token_expires = timedelta(days=settings.REFRESH_TOKEN_EXPIRE_DAYS)
    refresh_token = create_refresh_token(
        subject=user.email, expires_delta=refresh_token_expires
    )
    
    content = {"access_token": access_token, "token_type": "bearer"}
    response = JSONResponse(content=content)
    
    # Secure, HttpOnly, SameSite=Strict Cookie
    # NOTE: Setting secure=False for development/localhost support. 
    # In production, this should be controlled by an env var.
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=False, # Changed to False to support http://localhost
        samesite="lax", # Relaxed from strict to allow navigation flow
        max_age=settings.REFRESH_TOKEN_EXPIRE_DAYS * 24 * 60 * 60,
    )
    
    return response

@router.post("/refresh")
async def refresh_token(request: Request, response: Response, refresh_token: Optional[str] = Cookie(None)):
    if not refresh_token:
         raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token missing")
         
    try:
        payload = jwt.decode(refresh_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        token_type: str = payload.get("type")
        if email is None or token_type != "refresh":
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
    except jwt.JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")
        
    user = await User.find_one(User.email == email)
    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        
    # Rotate Tokens (Optional: Rotate Refresh Token too for max security, here we just refresh access)
    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email, expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}

@router.post("/logout")
async def logout(response: Response):
    response.delete_cookie("refresh_token")
    return {"message": "Logged out successfully"}

from app.models.organization import Organization
from app.models.warehouse import Warehouse

class EliteRegisterRequest(BaseModel):
    # Step 1: Profile
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    password: str
    password_confirm: str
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
        if data.password != data.password_confirm:
            raise HTTPException(status_code=400, detail="Passwords do not match")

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
            def send_email_wrapper(email_to, code):
                 try:
                     asyncio.run(EmailService.send_verification_email(email_to, code))
                 except Exception as e:
                     logger.error(f"Failed to send email in background thread: {e}")

            threading.Thread(target=send_email_wrapper, args=(new_user.email, otp)).start()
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

from fastapi.responses import RedirectResponse
from app.services.security import OrganizationVault
import httpx

# Helper to get current user from cookie in GET request
# from app.routers.users import get_current_user
# We need to import get_current_user but it might easier to duplicate logic or import from correct place if circular.
# Assuming get_current_user is available or can be imported. 
# Actually, the user might not be logged in if SameSite=Strict blocks cookies on redirect.
# For now, let's assume we can get the user OR we store it provisionally.

@router.get("/instagram/callback")
async def instagram_callback(background_tasks: BackgroundTasks, code: str, state: Optional[str] = None):
    """
    Exchanges OAuth code for Short-Lived Token, then Long-Lived Token,
    and saves it to the Organization.
    """
    # 1. Exchange Code for Short-Lived Token
    token_url = "https://api.instagram.com/oauth/access_token"
    payload = {
        "client_id": settings.INSTAGRAM_APP_ID,
        "client_secret": settings.INSTAGRAM_APP_SECRET,
        "grant_type": "authorization_code",
        "redirect_uri": settings.INSTAGRAM_REDIRECT_URI,
        "code": code
    }
    
    async with httpx.AsyncClient() as client:
        # Step A: Get Short-Lived Token
        resp = await client.post(token_url, data=payload)
        if resp.status_code != 200:
             return JSONResponse(status_code=400, content={"error": "Short-lived Token Exchange Failed", "details": resp.json()})
        
        data = resp.json()
        short_token = data.get("access_token")

        # Step B: Exchange for Long-Lived Access Token (60 days)
        # Reference: https://graph.instagram.com/access_token?grant_type=ig_exchange_token...
        llt_url = "https://graph.instagram.com/access_token"
        llt_params = {
            "grant_type": "ig_exchange_token",
            "client_secret": settings.INSTAGRAM_APP_SECRET,
            "access_token": short_token
        }
        
        llt_resp = await client.get(llt_url, params=llt_params)
        if llt_resp.status_code != 200:
            return JSONResponse(status_code=400, content={"error": "Long-lived Token Exchange Failed", "details": llt_resp.json()})
        
        llt_data = llt_resp.json()
        long_lived_token = llt_data.get("access_token")
        expires_in = llt_data.get("expires_in") # seconds
        
        # Step C: Initial Identity Fetch (Hybrid Identity Path)
        # Fetch account_id and username for immediate display.
        # channel_id remains None until confirmed by authoritative webhook.
        me_url = "https://graph.instagram.com/v24.0/me"
        me_resp = await client.get(me_url, params={"fields": "id,username", "access_token": long_lived_token})
        
        username = "Instagram Business"
        ig_user_id = None
        
        if me_resp.status_code == 200:
            me_data = me_resp.json()
            ig_user_id = me_data.get("id")
            username = me_data.get("username", username)

        # 4. Find Organization to Attach To
        org = None
        if state:
            try:
                from beanie import PydanticObjectId
                org = await Organization.get(PydanticObjectId(state))
            except Exception as e:
                logger.error(f"Failed to find organization by state {state}: {e}")
                pass
        
        if not org:
             return JSONResponse(status_code=404, content={"error": "Valid Organization ID (state) is required to link this account."})

        # 5. Encrypt and Save
        encrypted_token = OrganizationVault.encrypt(str(org.id), long_lived_token)
        
        token_expires_at = None
        if expires_in:
            token_expires_at = datetime.utcnow() + timedelta(seconds=expires_in)
        
        # Create a "pending" channel record with public account_id
        # channel_id is NOT set yet; it will be filled by the first confirmed webhook event
        new_channel = Organization.SocialChannel(
            platform="instagram",
            channel_id=None,
            account_id=str(ig_user_id) if ig_user_id else None,
            encrypted_access_token=encrypted_token,
            name=username,
            status="connected",
            token_expires_at=token_expires_at
        )

        # Replace or Append
        existing_idx = next((i for i, c in enumerate(org.channels) if c.platform == "instagram"), -1)
        if existing_idx >= 0:
            org.channels[existing_idx] = new_channel
        else:
            org.channels.append(new_channel)
            
        await org.save()

        # Step D: Automated Identity Ping
        # Sending a message to the target SID triggers a webhook back to us.
        # We embed the Org ID in the text to reliably promote the channel regardless of Meta's ID mismatches.
        try:
            target_sid = "1454192596272562"
            ping_text = f"Nawa Identity Handshake [ORG:{org.id}]"
            
            # Use ig_user_id (from /me) as the channel_id for the POST endpoint /{id}/messages
            await InstagramService.send_message(long_lived_token, str(ig_user_id), target_sid, ping_text)
            logger.info(f"Automated Identity Ping sent to {target_sid} for Org {org.id}")
        except Exception as e:
            logger.error(f"Failed to send Automated Identity Ping: {e}")

        # Step E: Background Historical Sync
        # Warm start the dashboard with the top 100 conversation headers.
        background_tasks.add_task(InstagramService.backfill_headers, str(org.owner_id), str(ig_user_id), long_lived_token)

    # 6. Redirect back to settings with success
    return RedirectResponse(url=f"https://nawaiq.com/settings/channels?success=instagram&username={username}")
