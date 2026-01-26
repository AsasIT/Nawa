import asyncio
import sys
from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorClient

# Add backend directory to path
sys.path.append(str(Path(__file__).parent.parent))

from app.core.config import settings

async def purge():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.DATABASE_NAME
    
    print(f"Purging database: {db_name}")
    await client.drop_database(db_name)
    print("Database purged successfully.")

if __name__ == "__main__":
    asyncio.run(purge())
