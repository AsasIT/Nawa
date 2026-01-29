
import logging
import hmac
import hashlib
import json
import httpx
from datetime import datetime
from fastapi import Request, HTTPException
from app.core.config import settings
from app.models.chat import Conversation, Message
from app.models.organization import Organization

logger = logging.getLogger(__name__)

class InstagramService:
    """
    Handles all interactions with the Instagram Graph API and Webhook processing.
    Scopes: instagram_manage_messages, instagram_basic
    """
    
    BASE_URL = "https://graph.instagram.com/v24.0"

    @staticmethod
    async def verify_signature(request: Request, body_bytes: bytes):
        """
        Validates the X-Hub-Signature-256 header using the App Secret.
        Essential for security to prevent spoofed requests.
        """
        signature_header = request.headers.get("X-Hub-Signature-256")
        if not signature_header:
            logger.warning("Missing X-Hub-Signature-256 header")
            # Strict mode: Always require signature if secret is present
            if settings.INSTAGRAM_APP_SECRET and not settings.INSTAGRAM_APP_SECRET.startswith("YOUR_"):
                 raise HTTPException(status_code=403, detail="Missing signature")
            return

        # 1. Extract hash
        try:
            sha_name, signature = signature_header.split('=')
        except ValueError:
             raise HTTPException(status_code=403, detail="Invalid signature format")

        if sha_name != 'sha256':
             raise HTTPException(status_code=403, detail="Invalid signature algorithm")

        # 2. Calculate Expected Hash
        # Use .strip() to avoid whitespace issues in env vars
        secret = settings.INSTAGRAM_APP_SECRET.strip()
        
        mac = hmac.new(
            key=secret.encode('utf-8'),
            msg=body_bytes,
            digestmod=hashlib.sha256
        )
        expected_signature = mac.hexdigest()
        
        # 3. Compare
        if not hmac.compare_digest(expected_signature, signature):
            logger.error(f"Signature mismatch! Expected: {expected_signature}, Got: {signature}")
            raise HTTPException(status_code=403, detail="Signature mismatch")

    @staticmethod
    async def send_message(access_token: str, channel_id: str, recipient_id: str, text: str):
        """
        Sends a text message to an Instagram user.
        Requires decrypted access_token and channel_id (authoritative entry_id).
        """
        if not text:
            return None

        # channel_id is the authoritative identifier (entry[0].id)
        url = f"{InstagramService.BASE_URL}/{channel_id}/messages"
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "recipient": {"id": recipient_id},
            "message": {"text": text}
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                logger.info(f"Message sent to {recipient_id}")
                return response.json()
            except httpx.HTTPStatusError as e:
                logger.error(f"Instagram API Error: {e.response.text}")
                raise e 
            except Exception as e:
                logger.error(f"Network Error sending to Instagram: {str(e)}")
                raise e

    @staticmethod
    async def process_webhook_event(entry: dict):
        """
        Parses webhook entry and yields relevant events.
        Does NOT access DB directly for Org lookup to keep this pure.
        Caller (webhooks.py) must handle Org resolution.
        """
        changes = entry.get("messaging", [])
        if not changes:
            return

        for event in changes:
            sender_id = event.get("sender", {}).get("id")
            recipient_id = event.get("recipient", {}).get("id")
            message = event.get("message")
            
            if not message or "text" not in message:
                continue
                
            yield {
                "sender_id": sender_id, 
                "recipient_id": recipient_id, 
                "message": message,
                "timestamp": event.get("timestamp")
            }

    @staticmethod
    async def fetch_user_profile(user_id: str, access_token: str):
        """
        Fetches public profile (name, profile_pic) from Instagram Graph API.
        """
        if not access_token:
            return None
            
        url = f"{InstagramService.BASE_URL}/{user_id}"
        params = {
            "fields": "name,username,profile_pic",
            "access_token": access_token
        }
        
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    return resp.json()
                else:
                    logger.warning(f"Failed to fetch profile for {user_id}: {resp.text}")
            except Exception as e:
                logger.error(f"Error fetching profile: {e}")
        return None

    @staticmethod
    async def sync_message_to_db(sender_id: str, text: str, org_id: str, platform: str="instagram", access_token: str = None):
        """
        Saves the message to MongoDB for a specific Organization.
        If conversation is new or missing name, it fetches from Instagram using access_token.
        """
        conv = await Conversation.find_one(
            Conversation.external_id == sender_id,
            Conversation.platform == platform,
            Conversation.owner_id == org_id
        )
        
        new_msg = Message(
            sender="customer",
            content=text,
            timestamp=datetime.utcnow()
        )
        
        if conv:
            conv.messages.append(new_msg)
            conv.last_message = text
            conv.last_message_at = datetime.utcnow()
            conv.unread_count += 1
            conv.status = "inquiry"
            
            # Update profile if generic (and token available)
            if access_token and conv.customer_name == "Instagram User":
                profile = await InstagramService.fetch_user_profile(sender_id, access_token)
                if profile:
                    conv.customer_name = profile.get("name") or profile.get("username") or "Instagram User"
                    # We might need a field for avatar in the future.
                    # conv.customer_avatar = profile.get("profile_pic")
            
            await conv.save()
            logger.info(f"Updated conversation {conv.id}")
            return conv
        else:
            # New Conversation
            customer_name = "Instagram User"
            
            if access_token:
                profile = await InstagramService.fetch_user_profile(sender_id, access_token)
                if profile:
                    customer_name = profile.get("name") or profile.get("username") or "Instagram User"
            
            conv = Conversation(
                platform=platform,
                external_id=sender_id,
                customer_name=customer_name,
                last_message=text,
                last_message_at=datetime.utcnow(),
                messages=[new_msg],
                owner_id=org_id,
                status="inquiry"
            )
            await conv.insert()
            logger.info(f"Created new conversation {conv.id}")
            return conv

