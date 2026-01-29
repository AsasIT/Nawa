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
    async for event in InstagramService.process_webhook_event(entry):
        sender_id = event["sender_id"]
        recipient_id = event["recipient_id"]
        message_data = event["message"]
        incoming_text = message_data.get("text")
        
        # 1. Lookup Organization by Channel (recipient_id = Account ID)
        org = await Organization.find_one({"channels": {"$elemMatch": {"account_id": recipient_id}}})
        if not org:
            logger.warning(f"Unknown Channel {recipient_id}. Ignoring event.")
            continue
            
        # 2. Decrypt Token (if needed for profile fetching, optional here)
        # We need to identity the channel to check 'is_self'
        channel = next((c for c in org.channels if c.account_id == recipient_id), None)
        
        # 3. Echo Check
        # If sender_id matches the Channel's Account ID, it's an Echo/Self message
        if sender_id == recipient_id: # or check is_echo in message_data
             logger.info(f"Ignoring Echo from {sender_id}")
             continue
             
        if message_data.get("is_echo"):
             continue

        # 4. Decrypt Token for Profile Fetching
        access_token = None
        if channel and channel.encrypted_access_token:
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

