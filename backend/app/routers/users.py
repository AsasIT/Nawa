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
