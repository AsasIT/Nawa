from fastapi import APIRouter, HTTPException, status, Depends
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from app.core.security import verify_password, create_access_token, get_password_hash
from app.models.user import User, UserCreate, UserInDB
from app.core.database import db
from datetime import timedelta
from app.core.config import settings

router = APIRouter()

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")

@router.post("/login")
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    user_data = await db.get_db().users.find_one({"email": form_data.username})
    if not user_data:
         # For initial setup, if no user exists, create one (FOR DEV ONLY)
        # In production this should be removed
        if form_data.username == "admin@nawa.com" and form_data.password == "admin":
             hashed = get_password_hash("admin")
             new_user = UserInDB(email="admin@nawa.com", hashed_password=hashed)
             await db.get_db().users.insert_one(new_user.dict(by_alias=True))
             user_data = await db.get_db().users.find_one({"email": form_data.username})
        else:
            raise HTTPException(status_code=400, detail="Incorrect email or password")
            
    if not user_data:
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    user = UserInDB(**user_data)
    if not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")

    access_token_expires = timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = create_access_token(
        subject=user.email, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}
