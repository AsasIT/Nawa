from datetime import datetime
from app.models.chat import Message


async def process_message(content: str, sender_id: str, platform: str) -> str | None:
    """
    Simulate an AI Agent processing a message.
    Returns a response string if the agent decides to reply, else None.
    """
    content_lower = content.lower()

    # Simple Keyword Intent Matching (Mock Brain)
    if "price" in content_lower or "how much" in content_lower:
        return "Our prices start from $29.99 for basic items. Check our catalog for details!"
    
    if "shipping" in content_lower or "deliver" in content_lower:
        return "We offer shipping to all regions within 3-5 business days."
    
    if "hello" in content_lower or "hi" in content_lower:
        return "Hello! Welcome to Nawa. How can I assist you today?"
        
    if "stock" in content_lower or "available" in content_lower:
        return "Yes, this item is currently in stock."

    # Default: No auto-reply for unknown queries (let human agent handle it)
    return None
