from fastapi import APIRouter, HTTPException, Depends
from typing import List
from app.models.chat import Conversation, Message
from app.core.database import db
from app.core.deps import get_current_user
from app.models.user import User
from datetime import datetime
from bson import ObjectId

router = APIRouter()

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
