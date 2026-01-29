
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
    async def send_reaction(access_token: str, channel_id: str, recipient_id: str, mid: str, emoji: str):
        """
        Sends a reaction to a specific Instagram message.
        """
        url = f"{InstagramService.BASE_URL}/{channel_id}/messages"
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "recipient": {"id": recipient_id},
            "reaction": {
                "action": "react",
                "mid": mid,
                "emoji": emoji
            }
        }
        
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                logger.info(f"Reaction {emoji} sent to message {mid}")
                return response.json()
            except httpx.HTTPStatusError as e:
                logger.error(f"Instagram API Error (Reaction): {e.response.text}")
                raise e 
            except Exception as e:
                logger.error(f"Network Error sending reaction: {str(e)}")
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
            reaction = event.get("reaction")
            
            yield {
                "sender_id": sender_id, 
                "recipient_id": recipient_id, 
                "message": message,
                "reaction": reaction,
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
    async def sync_message_to_db(
        sender_id: str, 
        text: str, 
        org_id: str, 
        platform: str = "instagram", 
        access_token: str = None,
        platform_message_id: str = None,
        media_url: str = None,
        thumbnail_url: str = None,
        is_echo: bool = False
    ):
        """
        Saves the message to MongoDB for a specific Organization.
        If conversation is new, it fetches from Instagram using access_token.
        Handles echoes by setting sender to "agent".
        """
        # 1. Resolve External ID (Customer ID)
        # For echoes, recipient_id is the customer. For incoming, sender_id is the customer.
        # This method assumes sender_id passed is ALREADY resolved to the customer's ID.
        
        conv = await Conversation.find_one(
            Conversation.external_id == sender_id,
            Conversation.platform == platform,
            Conversation.owner_id == org_id
        )
        
        # Avoid Duplicate Sync (if platform_message_id exists)
        if conv and platform_message_id:
            duplicate = next((m for m in conv.messages if m.platform_message_id == platform_message_id), None)
            if duplicate:
                return conv

        new_msg = Message(
            sender="agent" if is_echo else "customer",
            content=text or "[Media Attachment]",
            timestamp=datetime.utcnow(),
            platform_message_id=platform_message_id,
            media_url=media_url,
            thumbnail_url=thumbnail_url
        )
        
        if conv:
            conv.messages.append(new_msg)
            conv.last_message = new_msg.content
            conv.last_message_at = new_msg.timestamp
            if not is_echo:
                conv.unread_count += 1
            conv.status = "inquiry"
            
            # Use profile fetch for name if missing and token exists
            if access_token and (not conv.customer_name or conv.customer_name == "Instagram User"):
                profile = await InstagramService.fetch_user_profile(sender_id, access_token)
                if profile:
                    conv.customer_name = profile.get("name") or profile.get("username") or "Instagram User"
                    conv.customer_username = profile.get("username")
                    conv.customer_avatar = profile.get("profile_pic")
            
            await conv.save()
            logger.info(f"Synced message {platform_message_id} to conversation {conv.id}")
            return conv
        else:
            # New Conversation
            customer_name = "Instagram User"
            customer_username = None
            customer_avatar = None
            
            if access_token:
                profile = await InstagramService.fetch_user_profile(sender_id, access_token)
                if profile:
                    customer_name = profile.get("name") or profile.get("username") or "Instagram User"
                    customer_username = profile.get("username")
                    customer_avatar = profile.get("profile_pic")
            
            conv = Conversation(
                platform=platform,
                external_id=sender_id,
                customer_name=customer_name,
                customer_username=customer_username,
                customer_avatar=customer_avatar,
                last_message=new_msg.content,
                last_message_at=new_msg.timestamp,
                messages=[new_msg],
                owner_id=org_id,
                status="inquiry",
                unread_count=0 if is_echo else 1
            )
            await conv.insert()
            logger.info(f"Created new conversation {conv.id} via sync")
            return conv
    @staticmethod
    async def fetch_conversations(channel_id: str, access_token: str, limit: int = 100):
        """
        Fetches conversation headers from GET /me/conversations.
        """
        url = f"{InstagramService.BASE_URL}/{channel_id}/conversations"
        params = {
            "fields": "id,snippet,updated_time,participants,unread_count",
            "access_token": access_token,
            "limit": limit
        }
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    return resp.json().get("data", [])
                logger.warning(f"Failed to fetch conversations: {resp.text}")
            except Exception as e:
                logger.error(f"Error fetching conversations: {e}")
        return []

    @staticmethod
    async def fetch_messages(conversation_id: str, access_token: str, limit: int = 20):
        """
        Fetches messages for a specific thread from GET /{thread_id}/messages.
        """
        url = f"{InstagramService.BASE_URL}/{conversation_id}/messages"
        params = {
            "fields": "id,created_time,from,to,message,attachments{media_url,thumbnail_url},reactions",
            "access_token": access_token,
            "limit": limit
        }
        async with httpx.AsyncClient() as client:
            try:
                resp = await client.get(url, params=params)
                if resp.status_code == 200:
                    return resp.json().get("data", [])
                logger.warning(f"Failed to fetch messages for {conversation_id}: {resp.text}")
            except Exception as e:
                logger.error(f"Error fetching messages: {e}")
        return []

    @staticmethod
    async def backfill_headers(org_id: str, channel_id: str, access_token: str):
        """
        Background task to import conversation headers for a warm start.
        """
        logger.info(f"Starting Header Backfill for Org {org_id}")
        threads = await InstagramService.fetch_conversations(channel_id, access_token)
        logger.info(f"Backfill: Found {len(threads)} threads for Org {org_id}")
        
        for thread in threads:
            external_id = thread.get("id")
            snippet = thread.get("snippet", "")
            updated_at_str = thread.get("updated_time")
            updated_at = datetime.fromisoformat(updated_at_str.replace('Z', '+00:00')).replace(tzinfo=None) if updated_at_str else datetime.utcnow()
            
            # Resolve participants (excluding the bot itself)
            participants_data = thread.get("participants", {})
            if isinstance(participants_data, list):
                participants = participants_data
            else:
                participants = participants_data.get("data", [])
            
            logger.info(f"Backfill: Thread {external_id} has {len(participants)} participants")
            
            customer = next((p for p in participants if p.get("id") != channel_id), None)
            
            if not customer:
                logger.warning(f"Backfill: Could not resolve customer for thread {external_id}. Participants: {[p.get('id') for p in participants]}")
                continue
                
            customer_id = customer.get("id")
            customer_name = customer.get("name") or customer.get("username") or "Instagram User"
            customer_username = customer.get("username")
            
            logger.info(f"Backfill: Syncing {customer_name} ({customer_id}) for Org {org_id}")

            # Upsert Conversation (Headers only)
            conv = await Conversation.find_one(
                Conversation.external_id == customer_id,
                Conversation.platform == "instagram",
                Conversation.owner_id == org_id
            )
            
            if not conv:
                conv = Conversation(
                    platform="instagram",
                    external_id=customer_id,
                    customer_name=customer_name,
                    customer_username=customer_username,
                    last_message=snippet,
                    last_message_at=updated_at,
                    owner_id=org_id,
                    unread_count=thread.get("unread_count", 0)
                )
                await conv.insert()
                logger.info(f"Backfill: Created header for {customer_name} ({customer_id})")
            else:
                # Update existing if needed
                conv.customer_username = customer_username
                if conv.last_message_at < updated_at:
                    conv.last_message = snippet
                    conv.last_message_at = updated_at
                await conv.save()

        logger.info(f"Header Backfill complete for Org {org_id}")
