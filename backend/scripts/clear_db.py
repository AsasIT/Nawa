import asyncio
import sys
from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorClient

# Add backend directory to path
sys.path.append(str(Path(__file__).parent.parent))

# Force UTF-8 for Windows console
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')

from app.core.config import settings

async def clear_db():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.DATABASE_NAME
    
    print(f"Dropping database: {db_name}")
    await client.drop_database(db_name)
    print("Database cleared successfully.")

if __name__ == "__main__":
    asyncio.run(clear_db())
