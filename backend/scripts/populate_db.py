import asyncio
import os
import sys
from pathlib import Path
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

# Add backend directory to path
sys.path.append(str(Path(__file__).parent.parent))

from app.core.config import settings
from app.models import User, Product, Order

async def populate():
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]
    
    await init_beanie(database=db, document_models=[User, Product, Order])
    print("Beanie initialized.")

    # Create User
    user = await User.find_one(User.email == "owner@nawa.com")
    if not user:
        user = User(
            email="owner@nawa.com",
            hashed_password="hashed_secret",
            full_name="Nawa Owner",
            is_superuser=True
        )
        await user.insert()
        print("Created sample User.")
    else:
        print("Sample User already exists.")

    # Create Product
    product = await Product.find_one(Product.name == "Classic T-Shirt")
    if not product:
        product = Product(
            name="Classic T-Shirt",
            price=25.0,
            cost_price=10.0,
            stock_quantity=50,
            category="Clothing",
            description="A comfortable classic t-shirt.",
            variants=[{"size": "L", "color": "White", "stock": 50}]
        )
        await product.insert()
        print("Created sample Product.")
    else:
        print("Sample Product already exists.")

    # Create Order
    # Create Orders (Bulk for Dashboard)
    existing_orders = await Order.find_all().count()
    if existing_orders < 5:
        from datetime import datetime, timedelta
        import random
        
        print("Seeding robust order data...")
        users = [
            {"name": "Alice Smith", "email": "alice@example.com", "phone": "+123456"},
            {"name": "Bob Jones", "email": "bob@example.com", "phone": "+987654"},
            {"name": "Charlie Day", "email": "charlie@example.com", "phone": "+555555"},
        ]
        
        for i in range(20):
            # diverse dates for chart
            days_ago = random.randint(0, 30)
            created_at = datetime.utcnow() - timedelta(days=days_ago)
            user = random.choice(users)
            amount = random.randint(20, 150) + 0.99
            
            order = Order(
                customer_info=user,
                items=[{"product_id": str(product.id), "quantity": 1, "price": float(amount)}],
                total_amount=float(amount),
                status="pending",
                source=random.choice(["Facebook", "Instagram", "WhatsApp"]),
                created_at=created_at
            )
            await order.insert()
        print(f"Created 20 sample orders for dashboard.")
    else:
        print("Orders already exist, skipping seed.")

if __name__ == "__main__":
    asyncio.run(populate())
