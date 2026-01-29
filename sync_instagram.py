import asyncio
import logging
import sys
import os

# Add backend directory to sys.path so we can import 'app'
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from app.models.organization import Organization
from app.models.chat import Conversation
from app.models.user import User
from app.services.instagram import InstagramService
from app.services.security import OrganizationVault
from app.core.database import db
from beanie import init_beanie

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("manual_sync")

async def sync_all_channels():
    print("Connecting to Nawa Database...")
    db.connect()
    await init_beanie(
        database=db.get_db(),
        document_models=[Organization, Conversation, User]
    )
    
    orgs = await Organization.find_all().to_list()
    print(f"Found {len(orgs)} organizations.")
    
    for org in orgs:
        for channel in org.channels:
            if channel.platform == "instagram":
                print(f"\nProcessing Organization: {org.name} ({org.id})")
                print(f"Channel: {channel.name} ({channel.account_id or channel.channel_id})")
                
                try:
                    # Decrypt token
                    token = OrganizationVault.decrypt(str(org.id), channel.encrypted_access_token)
                    
                    # Determine source ID
                    channel_id = channel.channel_id or channel.account_id
                    
                    if not channel_id:
                        print(f"  [ERROR] No channel_id or account_id found for {channel.name}")
                        continue
                        
                    print(f"  [SYNC] Triggering header backfill for {channel.name}...")
                    
                    # Use owner_id (User ID) as per the latest fix in auth.py
                    await InstagramService.backfill_headers(
                        org_id=str(org.owner_id), 
                        channel_id=channel_id, 
                        access_token=token
                    )
                    
                    print(f"  [SUCCESS] Backfill complete for {channel.name}")
                    
                except Exception as e:
                    print(f"  [FAILURE] Failed to sync {channel.name}: {str(e)}")

if __name__ == "__main__":
    try:
        asyncio.run(sync_all_channels())
    except KeyboardInterrupt:
        pass
    except Exception as e:
        print(f"Critical error: {e}")
