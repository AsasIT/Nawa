
import asyncio
import logging
from app.core.database import init_db
from app.models.organization import Organization
from app.services.security import OrganizationVault
from app.models.user import User

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

async def setup_channel():
    await init_db()
    
    # 1. Find User/Org
    # In a real CLI, we might ask for email. Here we pick the first user for simplicity or specific email.
    user = await User.find_one({})
    if not user:
        logger.error("No users found. Please register a user first.")
        return

    org = await Organization.find_one(Organization.owner_id == str(user.id))
    if not org:
        logger.info(f"Creating Default Organization for {user.email}")
        org = Organization(name=f"{user.full_name}'s Org", owner_id=str(user.id))
        await org.insert()
    else:
        logger.info(f"Found Organization: {org.name}")

    # 2. Input Credentials
    print("\n--- Instagram Channel Setup ---")
    account_id = input("Enter Instagram Business Account ID: ").strip()
    access_token = input("Enter Long-Lived Access Token: ").strip()
    
    if not account_id or not access_token:
        logger.error("Both ID and Token are required.")
        return

    # 3. Encrypt
    encrypted_token = OrganizationVault.encrypt(str(org.id), access_token)
    
    # 4. Create/Update Channel
    new_channel = Organization.SocialChannel(
        platform="instagram",
        account_id=account_id,
        encrypted_access_token=encrypted_token,
        name="Instagram Professional",
        status="active"
    )
    
    # Check if exists and replace
    existing_idx = next((i for i, c in enumerate(org.channels) if c.platform == "instagram"), -1)
    if existing_idx >= 0:
        org.channels[existing_idx] = new_channel
        logger.info("Updated existing Instagram channel.")
    else:
        org.channels.append(new_channel)
        logger.info("Added new Instagram channel.")
        
    await org.save()
    logger.info("✅ Configuration Saved Securely.")

if __name__ == "__main__":
    asyncio.run(setup_channel())
