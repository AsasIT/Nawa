from fastapi import APIRouter, HTTPException, Body, Path
from typing import List, Optional
from app.models.order import Order, OrderCreate
from app.core.database import db
from bson import ObjectId
from pydantic import BaseModel

router = APIRouter()

class OrderStatusUpdate(BaseModel):
    status: str
    reason: Optional[str] = None

@router.get("/", response_model=List[Order])
async def get_orders(status: Optional[str] = None):
    query = {}
    if status:
        query["status"] = status
    orders = await db.get_db().orders.find(query).sort("created_at", -1).to_list(1000)
    return [Order(**o) for o in orders]

@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=400, detail="Invalid order ID")
    
    order = await db.get_db().orders.find_one({"_id": ObjectId(order_id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return Order(**order)

@router.put("/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str = Path(...), update: OrderStatusUpdate = Body(...)):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=400, detail="Invalid order ID")

    valid_statuses = ["pending", "approved", "refused", "shipped"]
    if update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    update_data = {"status": update.status}
    if update.reason:
        update_data["note"] = update.reason

    result = await db.get_db().orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")

    updated_order = await db.get_db().orders.find_one({"_id": ObjectId(order_id)})
    return Order(**updated_order)

# Temporary endpoint to create dummy orders for testing
@router.post("/seed", status_code=201)
async def seed_orders():
    # Check if orders exist
    count = await db.get_db().orders.count_documents({})
    if count > 0:
        return {"message": "Orders already seeded"}

    from datetime import datetime
    
    dummy_orders = [
        {
            "customer_info": {"name": "Alice Smith", "phone": "+1234567890", "address": "123 Main St"},
            "items": [
                {"product_id": "dummy_prod_1", "variant_sku": "TSHIRT-L-BLK", "quantity": 2, "price": 25.0}
            ],
            "total_amount": 50.0,
            "status": "pending",
            "created_at": datetime.utcnow()
        },
        {
            "customer_info": {"name": "Bob Jones", "phone": "+0987654321", "address": "456 Elm St"},
            "items": [
                {"product_id": "dummy_prod_2", "variant_sku": "JEANS-32-BLU", "quantity": 1, "price": 45.0}
            ],
            "total_amount": 45.0,
            "status": "pending",
            "created_at": datetime.utcnow()
        },
         {
            "customer_info": {"name": "Charlie Day", "phone": "+1122334455", "address": "789 Oak St"},
            "items": [
                {"product_id": "dummy_prod_1", "variant_sku": "TSHIRT-M-WHT", "quantity": 1, "price": 25.0}
            ],
            "total_amount": 25.0,
            "status": "approved",
            "created_at": datetime.utcnow()
        }
    ]
    
    await db.get_db().orders.insert_many(dummy_orders)
    return {"message": "Seeded dummy orders"}
