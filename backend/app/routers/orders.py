from fastapi import APIRouter, HTTPException, Body, Path, Depends
from typing import List, Optional
from app.models.order import Order, OrderCreate
from app.core.database import db
from app.core.deps import get_current_user
from app.models.user import User
from bson import ObjectId
from pydantic import BaseModel

router = APIRouter()

class OrderStatusUpdate(BaseModel):
    status: str
    reason: Optional[str] = None

@router.get("/", response_model=List[Order])
async def get_orders(status: Optional[str] = None, current_user: User = Depends(get_current_user)):
    query = {"owner_id": str(current_user.id)}
    if status:
        query["status"] = status
    orders = await db.get_db().orders.find(query).sort("created_at", -1).to_list(1000)
    return [Order(**o) for o in orders]

@router.get("/{order_id}", response_model=Order)
async def get_order(order_id: str, current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=400, detail="Invalid order ID")
    
    order = await db.get_db().orders.find_one({"_id": ObjectId(order_id), "owner_id": str(current_user.id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found or access denied")
    return Order(**order)

@router.put("/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str = Path(...), update: OrderStatusUpdate = Body(...), current_user: User = Depends(get_current_user)):
    if not ObjectId.is_valid(order_id):
        raise HTTPException(status_code=400, detail="Invalid order ID")

    valid_statuses = ["pending", "approved", "refused", "shipped"]
    if update.status not in valid_statuses:
        raise HTTPException(status_code=400, detail="Invalid status")

    # Fetch original order to check current status (verify ownership)
    order = await db.get_db().orders.find_one({"_id": ObjectId(order_id), "owner_id": str(current_user.id)})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    current_status = order.get("status")

    # LOGIC: If moving to 'approved' from a non-approved state, deduct stock
    if update.status == "approved" and current_status != "approved":
        items = order.get("items", [])
        
        # 1. Validate Stock First (Atomic-ish check)
        # Note: In a high-concurrency real app, usage of transactions (MongoDB 4.0+) is critical.
        # Here we do a simpler check-then-act for simplicity unless required otherwise.
        
        from app.models.product import Product # Delayed import to avoid circular dep if any
        
        for item in items:
            product_id = item.get("product_id")
            variant_sku = item.get("variant_sku")
            quantity = item.get("quantity", 0)
            
            if not product_id:
                continue

            if not ObjectId.is_valid(product_id):
                 print(f"Skipping stock check for invalid product ID: {product_id}")
                 continue

            product = await Product.get(product_id)
            if not product:
                # If product doesn't exist, we just skip stock deduction but allow status change
                # This prevents blocking the UI for deleted/dummy products
                print(f"Product {product_id} not found, skipping stock check")
                continue

            # Check Global Stock if no variant or simple product logic desired
            # But usually we check Variant stock first if SKU exists
            
            if variant_sku:
                # Find variant
                variant = next((v for v in product.variants if v.sku == variant_sku), None)
                if not variant:
                    # Soft error: log and continue, don't block status update
                    print(f"Variant {variant_sku} not found for product {product.name}, skipping stock check")
                    continue
                
                if variant.stock < quantity:
                     raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.name} ({variant_sku}). Available: {variant.stock}")
            else:
                # Simple Product Check
                if product.stock_quantity < quantity:
                    raise HTTPException(status_code=400, detail=f"Insufficient stock for {product.name}. Available: {product.stock_quantity}")

        # 2. Deduct Stock
        for item in items:
            product_id = item.get("product_id")
            variant_sku = item.get("variant_sku")
            quantity = item.get("quantity", 0)
            
            if not product_id: continue

            product = await Product.get(product_id)
            if not product: continue # Should be caught above
            
            if variant_sku:
                # Deduct from Variant AND Total
                for v in product.variants:
                    if v.sku == variant_sku:
                        v.stock -= quantity
                        break
                product.stock_quantity -= quantity
            else:
                # Deduct from Total
                product.stock_quantity -= quantity
            
            await product.save()

    update_data = {"status": update.status}
    if update.reason:
        update_data["note"] = update.reason

    result = await db.get_db().orders.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": update_data}
    )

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
    
    # Create Dummy Products first to have valid IDs
    from app.models.product import Product, Variant

    prod1 = Product(
        name="Premium T-Shirt",
        price=25.0,
        stock_quantity=100,
        variants=[Variant(sku="TSHIRT-L-BLK", stock=50, size="L", color="Black")],
        category="Clothing"
    )
    await prod1.create()

    prod2 = Product(
        name="Slim Fit Jeans",
        price=45.0,
        stock_quantity=50,
        variants=[Variant(sku="JEANS-32-BLU", stock=20, size="32", color="Blue")],
        category="Clothing"
    )
    await prod2.create()

    dummy_orders = [
        {
            "customer_info": {"name": "Alice Smith", "phone": "+1234567890", "address": "123 Main St"},
            "items": [
                {"product_id": str(prod1.id), "variant_sku": "TSHIRT-L-BLK", "quantity": 2, "price": 25.0}
            ],
            "total_amount": 50.0,
            "status": "pending",
            "created_at": datetime.utcnow()
        },
        {
            "customer_info": {"name": "Bob Jones", "phone": "+0987654321", "address": "456 Elm St"},
            "items": [
                {"product_id": str(prod2.id), "variant_sku": "JEANS-32-BLU", "quantity": 1, "price": 45.0}
            ],
            "total_amount": 45.0,
            "status": "pending",
            "created_at": datetime.utcnow()
        },
         {
            "customer_info": {"name": "Charlie Day", "phone": "+1122334455", "address": "789 Oak St"},
            "items": [
                {"product_id": str(prod1.id), "variant_sku": "TSHIRT-L-BLK", "quantity": 1, "price": 25.0}
            ],
            "total_amount": 25.0,
            "status": "approved",
            "created_at": datetime.utcnow()
        }
    ]
    
    await db.get_db().orders.insert_many(dummy_orders)
    return {"message": "Seeded dummy orders with valid products"}
