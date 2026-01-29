from fastapi import APIRouter, HTTPException, Depends
from typing import List, Dict, Any
from app.models.order import Order
from app.models.user import User
from app.models.chat import Conversation
from app.core.deps import get_current_user
from datetime import datetime, timedelta

router = APIRouter()

@router.get("/stats")
async def get_dashboard_stats(current_user: User = Depends(get_current_user)):
    """
    Get aggregated stats for the dashboard (filtered by current user).
    """
    total_revenue = 0
    # Filter by owner
    total_sales = await Order.find({"owner_id": str(current_user.id)}).count()
    
    # Calculate revenue
    orders = await Order.find({"owner_id": str(current_user.id)}).to_list()
    for order in orders:
        total_revenue += order.total_amount

    # Active Chats (user's chats only)
    active_chats = await Conversation.find({"is_open": True}).count()  # Keep global for now, or add owner if needed

    # Total Customers - in multi-tenant this doesn't make sense globally
    # For now, we'll count unique customer names from this user's orders
    unique_customers = set()
    for order in orders:
        customer_name = order.customer_info.get("name", "Unknown")
        unique_customers.add(customer_name)
    total_customers = len(unique_customers)

    return {
        "revenue": total_revenue,
        "sales": total_sales,
        "active_now": active_chats,
        "customers": total_customers
    }

@router.get("/overview")
async def get_revenue_overview(current_user: User = Depends(get_current_user)):
    """
    Get monthly revenue for the current year (filtered by current user).
    """
    # Initialize 12 months with 0
    months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    data = {month: 0 for month in months}
    
    # Aggregate actual order data for this user only
    orders = await Order.find({"owner_id": str(current_user.id)}).to_list()
    
    for order in orders:
        # Assuming order.created_at is a datetime object
        month_index = order.created_at.month - 1 # 0-11
        month_name = months[month_index]
        data[month_name] += order.total_amount

    return [{"name": k, "total": v} for k, v in data.items()] 

@router.get("/recent-sales")
async def get_recent_sales(current_user: User = Depends(get_current_user)):
    """
    Get the 5 most recent orders (filtered by current user).
    """
    recent_orders = await Order.find({"owner_id": str(current_user.id)}).sort("-created_at").limit(5).to_list()
    
    # Format for frontend
    return [
        {
            "id": str(order.id),
            "customer_name": order.customer_info.get("name", "Unknown"),
            "email": order.customer_info.get("email", ""), 
            "amount": order.total_amount,
            "avatar": "/avatars/01.png" # Placeholder avatar for now
        }
        for order in recent_orders
    ]

@router.get("/channels")
async def get_channels_status(current_user: User = Depends(get_current_user)):
    """
    Get the connection status of various channels from the Organization model.
    """
    from app.models.organization import Organization
    org = await Organization.find_one({"owner_id": str(current_user.id)})
    
    if not org:
        return []

    # Map database channels to frontend format
    db_channels = {c.platform: c for c in org.channels}
    
    platforms = [
        ("1", "facebook", "Facebook Page", "Connect your Facebook Page to receive messages and comments."),
        ("2", "instagram", "Instagram Business", "Connect your Instagram Business account for DMs and story replies."),
        ("3", "whatsapp", "WhatsApp Business", "Connect your WhatsApp Business API number."),
        ("4", "tiktok", "TikTok Shop", "Connect your TikTok Shop for order messages.")
    ]

    result = []
    for pid, platform_key, default_name, description in platforms:
        db_chan = db_channels.get(platform_key)
        result.append({
            "id": pid,
            "name": db_chan.name if db_chan else default_name,
            "platform": platform_key,
            "connected": db_chan.status == "connected" if db_chan else False,
            "description": description
        })

    return {
        "organization_id": str(org.id),
        "channels": result
    }

@router.delete("/channels/{platform}")
async def delete_channel(platform: str, current_user: User = Depends(get_current_user)):
    """
    Disconnects and removes a channel from the organization.
    """
    from app.models.organization import Organization
    org = await Organization.find_one({"owner_id": str(current_user.id)})
    
    if not org:
        raise HTTPException(status_code=404, detail="Organization not found")

    # Remove the channel
    original_count = len(org.channels)
    org.channels = [c for c in org.channels if c.platform != platform]
    
    if len(org.channels) == original_count:
        raise HTTPException(status_code=404, detail="Channel not found")
        
    await org.save()
    return {"message": f"Channel {platform} disconnected successfully"}


