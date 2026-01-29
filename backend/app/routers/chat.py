from fastapi import APIRouter, HTTPException, Depends, WebSocket, WebSocketDisconnect
from typing import List, Dict
from app.models.chat import Conversation, Message
from app.core.database import db
from app.core.deps import get_current_user
from app.models.user import User
from datetime import datetime
from bson import ObjectId

router = APIRouter()

# --- WebSocket Manager ---
class ConnectionManager:
    def __init__(self):
        # Map user_id to list of active websockets
        self.active_connections: Dict[str, List[WebSocket]] = {}

    async def connect(self, websocket: WebSocket, user_id: str):
        await websocket.accept()
        if user_id not in self.active_connections:
            self.active_connections[user_id] = []
        self.active_connections[user_id].append(websocket)

    def disconnect(self, websocket: WebSocket, user_id: str):
        if user_id in self.active_connections:
            self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def broadcast_user(self, user_id: str, message: dict):
        if user_id in self.active_connections:
            for connection in self.active_connections[user_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    # Clean up dead connections if needed, usually handled on disconnect
                    pass

manager = ConnectionManager()

@router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str): # We pass token in query param
    # Verify Token manually since WebSocket doesn't support Depends(get_current_user) header auth easily in all clients
    # For now, simplistic check or assume trusted if valid JWT.
    # To properly auth, we decode JWT.
    from jose import jwt, JWTError
    from app.core.config import settings

    user_id = None
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email = payload.get("sub")
        if email:
            user = await User.find_one(User.email == email)
            if user:
                user_id = str(user.id)
    except Exception:
        pass
    
    if not user_id:
        await websocket.close(code=4003)
        return

    await manager.connect(websocket, user_id)
    try:
        while True:
            await websocket.receive_text() # Keep alive
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)


@router.get("/conversations", response_model=List[Conversation])
async def get_conversations(current_user: User = Depends(get_current_user)):
    conversations = await Conversation.find({"owner_id": str(current_user.id)}).sort("-last_message_at").to_list()
    return conversations

@router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(conversation_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
    
    conversation = await Conversation.find_one(
        Conversation.id == ObjectId(conversation_id),
        Conversation.owner_id == str(current_user.id)
    )
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found or access denied")
    return conversation
    
from pydantic import BaseModel
from app.services.instagram import InstagramService
from app.models.organization import Organization
from app.services.security import OrganizationVault
from app.models.chat import Message

class SendMessageRequest(BaseModel):
    content: str

@router.post("/conversations/{conversation_id}/messages", response_model=Message)
async def send_message(
    conversation_id: str, 
    request: SendMessageRequest,
    current_user: User = Depends(get_current_user)
):
    if not ObjectId.is_valid(conversation_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
        
    conversation = await Conversation.find_one(
        Conversation.id == ObjectId(conversation_id),
        Conversation.owner_id == str(current_user.id)
    )
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
        
    # Create Message Object
    new_message = Message(
        sender="agent",
        content=request.content,
        timestamp=datetime.utcnow()
    )
    
    # 1. Optimistic Save (Pending) could happen here, or mapped to 'sent' after API success.
    # We will append now.
    conversation.messages.append(new_message)
    conversation.last_message = request.content
    conversation.last_message_at = datetime.utcnow()
    
    # Send via Instagram Service
    if conversation.platform == "instagram":
        # 1. Get Organization
        org = await Organization.find_one(Organization.owner_id == str(current_user.id))
        
        # 2. Get Channel
        channel = next((c for c in org.channels if c.platform == "instagram"), None)
        
        if channel and channel.encrypted_access_token:
            try:
                # 3. Decrypt Token
                token = OrganizationVault.decrypt(str(org.id), channel.encrypted_access_token)
                
                # 4. Send API Call using channel_id (authoritative) or account_id (fallback)
                target_id = channel.channel_id or channel.account_id
                if not target_id:
                     raise ValueError("No valid ID (channel_id or account_id) found for message sending.")
                     
                resp = await InstagramService.send_message(token, target_id, conversation.external_id, request.content)
                # If we wanted to store IG Message ID, we could: new_message.external_id = resp['message_id']
                
            except Exception as e:
                print(f"Failed to send to Instagram: {e}")
                # We could mark message as failed here
                pass

    # Save to Persistence
    await conversation.save()
    
    # Broadcast to other tabs of this user
    await manager.broadcast_user(str(current_user.id), {
        "event": "message_sent",
        "conversation_id": str(conversation.id),
        "message": new_message.dict()
    })
    
    return new_message
 
@router.post("/conversations/{conversation_id}/messages/{message_id}/reaction")
async def send_reaction(
    conversation_id: str,
    message_id: str, # platform_message_id
    request: dict, # {"emoji": "❤️"}
    current_user: User = Depends(get_current_user)
):
    emoji = request.get("emoji")
    if not emoji:
        raise HTTPException(status_code=400, detail="Emoji is required")

    conversation = await Conversation.find_one(
        Conversation.id == ObjectId(conversation_id),
        Conversation.owner_id == str(current_user.id)
    )
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # 1. Update DB Local Message list
    msg = next((m for m in conversation.messages if m.platform_message_id == message_id), None)
    if not msg:
        raise HTTPException(status_code=404, detail="Message not found")

    # Add or update agent reaction
    existing = next((r for r in msg.reactions if r.get("sender_id") == str(current_user.id)), None)
    if existing:
        existing["emoji"] = emoji
    else:
        msg.reactions.append({"emoji": emoji, "sender_id": str(current_user.id), "timestamp": datetime.utcnow()})

    await conversation.save()

    # 2. External Sync if Instagram
    if conversation.platform == "instagram":
        org = await Organization.find_one(Organization.owner_id == str(current_user.id))
        channel = next((c for c in org.channels if c.platform == "instagram"), None)
        
        if channel and channel.encrypted_access_token:
            try:
                token = OrganizationVault.decrypt(str(org.id), channel.encrypted_access_token)
                target_bot_id = channel.channel_id or channel.account_id
                await InstagramService.send_reaction(token, target_bot_id, conversation.external_id, message_id, emoji)
            except Exception as e:
                print(f"Failed to send reaction to Instagram: {e}")

    # 3. Broadcast
    await manager.broadcast_user(str(current_user.id), {
        "event": "reaction_updated",
        "conversation_id": str(conversation.id),
        "message_id": message_id,
        "reactions": [r for r in msg.reactions]
    })

    return {"status": "ok", "reactions": msg.reactions}


@router.post("/seed", status_code=201)
async def seed_conversations(current_user: User = Depends(get_current_user)):
    # Only seed if user has no conversations
    count = await Conversation.find({"owner_id": str(current_user.id)}).count()
    if count > 0:
        return {"message": "Conversations already seeded for this user"}

    dummy_data = [
        Conversation(
            platform="whatsapp",
            external_id="wa_12345",
            customer_name="Ahmed Al-Salem",
            last_message="Hi, do you deliver to Riyadh?",
            owner_id=str(current_user.id),
            messages=[
                Message(sender="customer", content="Hi, do you deliver to Riyadh?", timestamp=datetime.utcnow())
            ]
        ),
        Conversation(
            platform="instagram",
            external_id="ig_67890",
            customer_name="Sarah Fashion",
            last_message="How much is the red dress?",
            owner_id=str(current_user.id),
            messages=[
                Message(sender="customer", content="I saw your post", timestamp=datetime.utcnow()),
                Message(sender="agent", content="It's 250 SAR", timestamp=datetime.utcnow()),
                Message(sender="customer", content="How much is the red dress?", timestamp=datetime.utcnow())
            ]
        ),
        Conversation(
            platform="facebook",
            external_id="fb_11223",
            customer_name="Tech Solutions Co.",
            last_message="We need a bulk order.",
            owner_id=str(current_user.id),
            messages=[
                Message(sender="customer", content="We need a bulk order.", timestamp=datetime.utcnow())
            ]
        )
    ]
    
    await Conversation.insert_many(dummy_data)
    return {"message": "Seeded dummy conversations"}
