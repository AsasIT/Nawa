from fastapi import APIRouter, Request, HTTPException, Query, Response, BackgroundTasks
from typing import Dict, Any
import logging
from app.core.config import settings
from app.services.instagram import InstagramService
from app.models.organization import Organization
from app.services.security import OrganizationVault

router = APIRouter()
logger = logging.getLogger(__name__)

VERIFY_TOKEN = settings.INSTAGRAM_VERIFY_TOKEN

@router.get("/meta")
async def verify_meta_webhook(
    mode: str = Query(..., alias="hub.mode"),
    token: str = Query(..., alias="hub.verify_token"),
    challenge: str = Query(..., alias="hub.challenge"),
):
    if mode == "subscribe" and token == VERIFY_TOKEN:
        logger.info("Meta Webhook Handshake Successful")
        return Response(content=challenge, media_type="text/plain")
    
    logger.warning(f"Webhook Verification Failed. Token: {token}")
    raise HTTPException(status_code=403, detail="Verification failed")

@router.post("/meta")
async def handle_meta_event(request: Request, background_tasks: BackgroundTasks):
    """
    Secure Webhook Listener for Meta Events.
    """
    # 1. Security: Verify Signature
    body_bytes = await request.body()
    await InstagramService.verify_signature(request, body_bytes)
    
    # 2. Parse Body
    try:
        body = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON")

    # 3. Process Events
    object_type = body.get("object")
    if object_type == "instagram":
        for entry in body.get("entry", []):
            background_tasks.add_task(process_entry_background, entry)
            
    return {"status": "ok"}

async def process_entry_background(entry: Dict):
    webhook_channel_id = entry.get("id")
    if not webhook_channel_id:
        logger.warning("Webhook entry missing ID. Skipping.")
        return

    async for event in InstagramService.process_webhook_event(entry):
        sender_id = event["sender_id"]
        recipient_id = event["recipient_id"]
        message_data = event["message"]
        incoming_text = message_data.get("text")
        
        # 1. Lookup Organization by Channel (canonical channel_id = entry_id)
        org = await Organization.find_one({
            "channels": {
                "$elemMatch": {
                    "platform": "instagram", 
                    "channel_id": webhook_channel_id
                }
            }
        })
        
        if not org:
            # RELIABLE HANDSHAKE PROMOTION: Check if this is an automated ping message
            # The message text pattern is: "Nawa Identity Handshake [ORG:(...)]"
            import re
            handshake_match = re.search(r"Nawa Identity Handshake \[ORG:([a-f\d]{24})\]", incoming_text) if incoming_text else None
            
            if handshake_match:
                from beanie import PydanticObjectId
                target_org_id = handshake_match.group(1)
                org = await Organization.get(PydanticObjectId(target_org_id))
                
                if org:
                    # Promote the first pending instagram channel for this Org
                    channel = next((c for c in org.channels if c.platform == "instagram" and c.channel_id is None), None)
                    if channel:
                        channel.channel_id = webhook_channel_id
                        channel.name = f"@{channel.name} ({webhook_channel_id})" 
                        await org.save()
                        logger.info(f"Handshake: Promoted channel_id {webhook_channel_id} for Org {org.id} via Message Content")
                
            if not org:
                # HYBRID PROMOTION FALLBACK: Look for a channel where account_id matches the bot's ID
                # In webhooks, recipient_id is the bot's ID for incoming messages.
                # sender_id is the bot's ID for outgoing messages (echoes).
                target_bot_id = recipient_id if not message_data.get("is_echo") else sender_id
                
                org = await Organization.find_one({
                    "channels": {
                        "$elemMatch": {
                            "platform": "instagram", 
                            "channel_id": None,
                            "account_id": target_bot_id
                        }
                    }
                })
                
                if org:
                    # Promote this channel: set the authoritative channel_id
                    channel = next((c for c in org.channels if c.platform == "instagram" and c.account_id == target_bot_id and c.channel_id is None), None)
                    if channel:
                        channel.channel_id = webhook_channel_id
                        channel.name = f"@{channel.name} ({webhook_channel_id})" 
                        await org.save()
                        logger.info(f"Hybrid: Promoted channel_id {webhook_channel_id} for Org {org.id} via account_id match")
                else:
                    logger.warning(f"Unknown Channel {webhook_channel_id} (Target Bot: {target_bot_id}) and no pending match. Ignoring.")
                    continue
            
        # 2. Identify the specific channel in the org
        channel = next((c for c in org.channels if c.platform == "instagram" and c.channel_id == webhook_channel_id), None)
        if not channel:
             continue

        # 3. Echo Check
        if sender_id == recipient_id: 
             logger.info(f"Ignoring Echo from {sender_id}")
             continue
             
        if message_data.get("is_echo"):
             continue

        # 4. Decrypt Token for Syncing
        access_token = None
        if channel.encrypted_access_token:
            try:
                access_token = OrganizationVault.decrypt(str(org.id), channel.encrypted_access_token)
            except Exception as e:
                logger.error(f"Failed to decrypt token for profile fetch: {e}")

        # 5. Sync to DB
        conv = await InstagramService.sync_message_to_db(sender_id, incoming_text, str(org.owner_id), access_token=access_token)
        
        # 6. Real-Time Broadcast
        try:
            from app.routers.chat import manager
            message_obj = conv.messages[-1]
            await manager.broadcast_user(str(org.owner_id), {
                "event": "message_received",
                "conversation_id": str(conv.id),
                "message": message_obj.dict()
            })
        except Exception as e:
            logger.error(f"Failed to broadcast websocket: {e}")

