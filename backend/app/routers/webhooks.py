from fastapi import APIRouter, Request, HTTPException, Query, Response
from typing import Dict, Any, Optional
import logging
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

# This should be in your environment variables
VERIFY_TOKEN = settings.SECRET_KEY # Using secret key for now, or use a dedicated WEBHOOK_VERIFY_TOKEN

@router.get("/meta")
async def verify_meta_webhook(
    mode: str = Query(..., alias="hub.mode"),
    token: str = Query(..., alias="hub.verify_token"),
    challenge: str = Query(..., alias="hub.challenge"),
):
    """
    Meta Webhook Verification Endpoint.
    Responds to the 'hub.challenge' if the verify token matches.
    """
    if mode == "subscribe" and token == VERIFY_TOKEN:
        logger.info("Meta Webhook Verified")
        return Response(content=challenge, media_type="text/plain")
    
    logger.warning(f"Webhook verification failed. Mode: {mode}, Token: {token}")
    raise HTTPException(status_code=403, detail="Verification failed")

@router.post("/meta")
async def handle_meta_event(request: Request):
    """
    Receive incoming events from Meta (Messenger, Instagram, WhatsApp).
    """
    body = await request.json()
    logger.info(f"Received Meta Event: {body}")

    # Process events based on 'object' type
    object_type = body.get("object")
    
    if object_type == "page":
        # Handle Messenger/Facebook Page events
        for entry in body.get("entry", []):
            messaging_events = entry.get("messaging", [])
            for event in messaging_events:
                await process_messaging_event(event, platform="facebook")
                
    elif object_type == "instagram":
        # Handle Instagram events
        for entry in body.get("entry", []):
            messaging_events = entry.get("messaging", [])
            for event in messaging_events:
                 await process_messaging_event(event, platform="instagram")
                 
    elif object_type == "whatsapp_business_account":
        # Handle WhatsApp events
        for entry in body.get("entry", []):
            changes = entry.get("changes", [])
            for change in changes:
                if change.get("field") == "messages":
                     await process_whatsapp_event(change.get("value"))

    return {"status": "ok"}

from app.services.ai_agent import process_message

async def process_messaging_event(event: Dict[str, Any], platform: str):
    sender_id = event.get("sender", {}).get("id")
    recipient_id = event.get("recipient", {}).get("id")
    message = event.get("message")
    
    if message and "text" in message:
        incoming_text = message['text']
        print(f"[{platform}] Message from {sender_id}: {incoming_text}")
        
        # 1. TODO: Save User Message to DB
        
        # 2. AI Processing
        reply = await process_message(incoming_text, sender_id, platform)
        if reply:
            print(f"[AI AGENT] Auto-replying to {sender_id}: {reply}")
            # 3. TODO: Send Reply via Platform API
            # 4. TODO: Save Agent Reply to DB

async def process_whatsapp_event(value: Dict[str, Any]):
    # WhatsApp structure is different
    contacts = value.get("contacts", [])
    messages = value.get("messages", [])
    
    if messages:
        for msg in messages:
            sender = msg.get("from")
            text = msg.get("text", {}).get("body")
            print(f"[whatsapp] Message from {sender}: {text}")
