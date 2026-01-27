import asyncio
from app.core.database import db
from app.models.user import User
from app.core.security import get_password_hash
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

async def reset_password():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(database=client[settings.DATABASE_NAME], document_models=[User])
    
    email = input("Enter user email: ")
    user = await User.find_one(User.email == email)
    
    if not user:
        print("User not found!")
        return
        
    new_pass = input("Enter new password: ")
    user.hashed_password = get_password_hash(new_pass)
    await user.save()
    print("Password updated successfully!")

if __name__ == "__main__":
    asyncio.run(reset_password())
