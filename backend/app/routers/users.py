from fastapi import APIRouter, HTTPException, status, Depends
from app.models.user import User, UserUpdate, PasswordChange
from app.core.security import verify_password, get_password_hash
from app.core.deps import get_current_user

router = APIRouter()

@router.get("/me", response_model=User)
async def read_users_me(current_user: User = Depends(get_current_user)):
    return current_user

@router.put("/me", response_model=User)
async def update_user_me(user_update: UserUpdate, current_user: User = Depends(get_current_user)):
    if user_update.full_name is not None:
        current_user.full_name = user_update.full_name
    if user_update.avatar_url is not None:
        current_user.avatar_url = user_update.avatar_url
    
    await current_user.save()
    return current_user

@router.post("/me/password")
async def change_password(password_change: PasswordChange, current_user: User = Depends(get_current_user)):
    if not verify_password(password_change.current_password, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect current password"
        )
    
    current_user.hashed_password = get_password_hash(password_change.new_password)
    await current_user.save()
    return {"message": "Password updated successfully"}

@router.post("/me/2fa")
async def toggle_2fa(enable: bool, current_user: User = Depends(get_current_user)):
    current_user.two_factor_enabled = enable
    await current_user.save()
    return {"message": f"Two-factor authentication {'enabled' if enable else 'disabled'}"}

import shutil
import os
import uuid
from fastapi import UploadFile, File

@router.post("/me/avatar", response_model=User)
async def upload_avatar(file: UploadFile = File(...), current_user: User = Depends(get_current_user)):
    ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}
    filename = file.filename
    extension = filename.split(".")[-1].lower() if "." in filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(status_code=400, detail="File type not supported")

    upload_dir = "uploads/avatars"
    os.makedirs(upload_dir, exist_ok=True)
    
    unique_filename = f"{current_user.id}_{uuid.uuid4()}.{extension}"
    file_path = os.path.join(upload_dir, unique_filename)
    
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Construct URL (assuming server runs on localhost:8000)
    # Ideally should be configurable, but relative path works for frontend if proxied or absolute if known
    avatar_url = f"http://localhost:8000/uploads/avatars/{unique_filename}"
    
    current_user.avatar_url = avatar_url
    await current_user.save()
    return current_user
