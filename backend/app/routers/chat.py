from fastapi import APIRouter

router = APIRouter()

@router.post("/message")
async def chat_message(message: str):
    return {"reply": "This is a placeholder for the AI agent response."}
