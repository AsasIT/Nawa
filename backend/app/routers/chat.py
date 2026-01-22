from fastapi import APIRouter, HTTPException
from typing import List
from app.models.chat import Conversation, Message
from app.core.database import db
from datetime import datetime
from bson import ObjectId

router = APIRouter()

@router.get("/conversations", response_model=List[Conversation])
async def get_conversations():
    conversations = await Conversation.find().sort("-last_message_at").to_list()
    return conversations

@router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str):
    if not ObjectId.is_valid(conversation_id):
        raise HTTPException(status_code=400, detail="Invalid ID")
    
    conversation = await Conversation.find_one(Conversation.id == ObjectId(conversation_id))
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation

@router.post("/seed", status_code=201)
async def seed_conversations():
    # Only seed if empty
    count = await Conversation.count()
    if count > 0:
        return {"message": "Conversations already seeded"}

    dummy_data = [
        Conversation(
            platform="whatsapp",
            external_id="wa_12345",
            customer_name="Ahmed Al-Salem",
            last_message="Hi, do you deliver to Riyadh?",
            messages=[
                Message(sender="customer", content="Hi, do you deliver to Riyadh?", timestamp=datetime.utcnow())
            ]
        ),
        Conversation(
            platform="instagram",
            external_id="ig_67890",
            customer_name="Sarah Fashion",
            last_message="How much is the red dress?",
            messages=[
                Message(sender="customer", content="Create post", timestamp=datetime.utcnow()),
                Message(sender="agent", content="It's 250 SAR", timestamp=datetime.utcnow()),
                Message(sender="customer", content="How much is the red dress?", timestamp=datetime.utcnow())
            ]
        ),
        Conversation(
            platform="facebook",
            external_id="fb_11223",
            customer_name="Tech Solutions Co.",
            last_message="We need a bulk order.",
            messages=[
                 Message(sender="customer", content="We need a bulk order.", timestamp=datetime.utcnow())
            ]
        )
    ]
    
    await Conversation.insert_many(dummy_data)
    return {"message": "Seeded dummy conversations"}
