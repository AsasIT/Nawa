import asyncio
from app.core.database import db
from app.models.user import User
from app.core.security import get_password_hash
from beanie import init_beanie
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

async def force_reset():
    print(f"Connecting to MongoDB at {settings.MONGODB_URL}...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(database=client[settings.DATABASE_NAME], document_models=[User])
    
    email = "mu0rttadha@gmail.com"
    new_pass = "123123"
    
    print(f"Searching for user: {email}")
    user = await User.find_one(User.email == email)
    
    if not user:
        print(f"ERROR: User {email} not found!")
        return
        
    print("User found. Resetting password...")
    user.hashed_password = get_password_hash(new_pass)
    await user.save()
    print(f"SUCCESS: Password for {email} reset to '{new_pass}'")

if __name__ == "__main__":
    asyncio.run(force_reset())
