import asyncio
import sys
import random
import argparse
from pathlib import Path
from datetime import datetime, timedelta, timezone
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie

# Add backend directory to path
sys.path.append(str(Path(__file__).parent.parent))

# Force UTF-8 for Windows console
if sys.platform == "win32":
    sys.stdout.reconfigure(encoding='utf-8')

from app.core.config import settings
from app.models import (
    User, 
    Product, 
    Order,
)
from app.models.chat import Conversation, Message
from app.models.warehouse import Warehouse
from app.models.supplier import Supplier
from app.models.purchase_order import PurchaseOrder, PurchaseOrderItem, PurchaseOrderStatus

# Helper for UTC now
def utc_now():
    return datetime.now(timezone.utc)

async def populate_ar(user_email: str = "owner@nawa.com"):
    print("Connecting to MongoDB...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]
    
    await init_beanie(
        database=db, 
        document_models=[
            User, 
            Product, 
            Order, 
            Conversation, 
            Warehouse, 
            Supplier, 
            PurchaseOrder
        ]
    )
    print("Beanie initialized.")

    # --- 1. Get or Create User ---
    user = await User.find_one(User.email == user_email)
    if not user:
        # Create the user if doesn't exist
        from app.core.security import get_password_hash
        user = User(
            email=user_email,
            hashed_password=get_password_hash("password123"),
            full_name=f"مستخدم تجريبي ({user_email})",
            is_superuser=False
        )
        await user.insert()
        print(f"Created user: {user_email}")
    else:
        print(f"Using existing user: {user_email}")
    
    owner_id = str(user.id)
    print(f"Populating Arabic data for owner_id: {owner_id}")

    # --- 2. Warehouses ---
    warehouses_data = [
        {"name": "مركز بغداد الرئيسي", "address": "الكرادة، بغداد"},
        {"name": "مستودع البصرة", "address": "العشار، البصرة"},
        {"name": "مخازن أربيل", "address": "إمباير وورلد، أربيل"}
    ]
    created_warehouses = []
    for wh_data in warehouses_data:
        wh = await Warehouse.find_one(Warehouse.name == wh_data["name"], Warehouse.owner_id == owner_id)
        if not wh:
            wh = Warehouse(created_at=utc_now(), owner_id=owner_id, **wh_data)
            await wh.insert()
            print(f"Created warehouse: {wh.name}")
        created_warehouses.append(wh)

    # --- 3. Suppliers ---
    suppliers_data = [
        {
            "name": "أقمشة إسطنبول المحدودة",
            "contact_name": "محمد يلماز",
            "email": "mehmet@istanbulfabrics.com",
            "phone": "+90 555 123 4567",
            "address": "مارتر، إسطنبول، تركيا",
            "website": "www.istanbulfabrics.com"
        },
        {
            "name": "قوانغتشو للمنسوجات",
            "contact_name": "لي وي",
            "email": "sales@gz-textil.cn",
            "phone": "+86 138 0000 0000",
            "address": "قوانغتشو، الصين",
            "website": "www.gz-textil.cn"
        },
        {
            "name": "الرافدين المحلي",
            "contact_name": "علي حسن",
            "email": "ali@rafidain.iq",
            "phone": "+964 770 111 2222",
            "address": "باب الشرقي، بغداد",
            "website": ""
        }
    ]
    created_suppliers = []
    for sup_data in suppliers_data:
        sup = await Supplier.find_one(Supplier.name == sup_data["name"], Supplier.owner_id == owner_id)
        if not sup:
            sup = Supplier(created_at=utc_now(), owner_id=owner_id, **sup_data)
            await sup.insert()
            print(f"Created supplier: {sup.name}")
        created_suppliers.append(sup)

    # --- 4. Products (Arabic Names) ---
    products_data = [
        {
            "name": "فستان حريري مسائي",
            "name_ar": "فستان حريري مسائي",
            "category": "فساتين",
            "price": 85.0,
            "cost_price": 40.0,
            "stock_quantity": 30,
            "description": "فستان حريري أنيق مناسب للمناسبات المسائية",
            "variants": [
                {"size": "S", "color": "أحمر", "stock": 10},
                {"size": "M", "color": "أحمر", "stock": 10},
                {"size": "L", "color": "أسود", "stock": 10}
            ]
        },
        {
            "name": "عباية عصرية",
            "name_ar": "عباية عصرية",
            "category": "عبايات",
            "price": 60.0,
            "cost_price": 25.0,
            "stock_quantity": 100,
            "description": "عباية بتصميم عصري وقماش مريح",
            "variants": [
                {"size": "Free", "color": "أسود", "stock": 100}
            ]
        },
        {
            "name": "قميص كلاسيكي",
            "name_ar": "قميص كلاسيكي",
            "category": "بلوزات",
            "price": 25.0,
            "cost_price": 10.0,
            "stock_quantity": 200,
            "description": "قميص قطني فاخر",
            "variants": [
                {"size": "S", "color": "أبيض", "stock": 50},
                {"size": "M", "color": "أبيض", "stock": 50},
                {"size": "L", "color": "أبيض", "stock": 50},
                {"size": "XL", "color": "أسود", "stock": 50}
            ]
        },
        {
            "name": "بنطال جينز",
            "name_ar": "بنطال جينز",
            "category": "بناطيل",
            "price": 45.0,
            "cost_price": 18.0,
            "stock_quantity": 80,
            "description": "بنطال جينز عالي الخصر",
            "variants": [
                {"size": "28", "color": "أزرق", "stock": 20},
                {"size": "30", "color": "أزرق", "stock": 20},
                {"size": "32", "color": "أزرق", "stock": 20},
                {"size": "34", "color": "أسود", "stock": 20}
            ]
        }
    ]
    created_products = []
    for prod_data in products_data:
        prod = await Product.find_one(Product.name == prod_data["name"], Product.owner_id == owner_id)
        if not prod:
            prod = Product(owner_id=owner_id, **prod_data)
            await prod.insert()
            print(f"Created product: {prod.name}")
        created_products.append(prod)

    # --- 5. Orders (Arabic Customer Names) ---
    existing_orders = await Order.find({"owner_id": owner_id}).count()
    if existing_orders < 30:
        print("Seeding robust order data...")
        users_list = [
            {"name": "زهراء أحمد", "phone": "+964770123456", "address": "المنصور، بغداد"},
            {"name": "ليلى كريم", "phone": "+964780987654", "address": "الكرادة، بغداد"},
            {"name": "عمر فاروق", "phone": "+964750555666", "address": "الجادرية، بغداد"},
            {"name": "نور علي", "phone": "+964771222333", "address": "مركز مدينة البصرة"},
            {"name": "حسن محمد", "phone": "+964790111222", "address": "أربيل، طريق ١٠٠ متر"}
        ]
        
        sources = ["فيسبوك", "إنستغرام", "واتساب", "المتجر", "تيك توك"]
        statuses = ["pending", "approved", "shipped", "delivered", "refused"]
        
        for i in range(50):
            days_ago = random.randint(0, 60)
            created_at = utc_now() - timedelta(days=days_ago, minutes=random.randint(0, 1440))
            
            customer = random.choice(users_list)
            
            # Random items
            num_items = random.randint(1, 3)
            order_items = []
            total_amount = 0.0
            
            for _ in range(num_items):
                prod = random.choice(created_products)
                qty = random.randint(1, 2)
                price = prod.price
                variant_sku = None
                if prod.variants:
                    variant = random.choice(prod.variants)
                    variant_sku = f"{prod.name}-{variant.size or 'Free'}-{variant.color or 'Any'}"
                
                order_items.append({
                    "product_id": str(prod.id),
                    "variant_sku": variant_sku,
                    "quantity": qty,
                    "price": price
                })
                total_amount += (price * qty)
            
            # Weighted status: more recent => pending
            if days_ago < 2:
                status = "pending"
            elif days_ago < 5:
                status = random.choice(["pending", "approved", "shipped"])
            else:
                status = random.choice(["shipped", "delivered", "refused"])

            order = Order(
                owner_id=owner_id,
                customer_info={
                    "name": customer["name"],
                    "phone": customer["phone"],
                    "address": customer["address"]
                },
                items=order_items,
                total_amount=total_amount,
                status=status,
                source=random.choice(sources),
                created_at=created_at,
                note="يرجى الاتصال قبل التسليم" if random.random() > 0.8 else None
            )
            await order.insert()
        print("Created 50 sample orders.")
    else:
        print("Orders already exist for this user, skipping.")

    # --- 6. Conversations (Chat - Arabic) ---
    existing_chats = await Conversation.find({"owner_id": owner_id}).count()
    if existing_chats < 5:
        print("Seeding conversations...")
        
        # Conversation 1: Active Inquiry
        chat1 = Conversation(
            owner_id=owner_id,
            platform="whatsapp",
            external_id="+964770123456",
            customer_name="زهراء أحمد",
            customer_avatar=None,
            is_open=True,
            unread_count=2,
            messages=[
                Message(sender="customer", content="مرحبا، هل لديكم الفستان الحريري بالأحمر؟", timestamp=utc_now() - timedelta(hours=2)),
                Message(sender="agent", content="مرحبا زهراء، نعم متوفر بمقاس S و M", timestamp=utc_now() - timedelta(hours=1, minutes=55)),
                Message(sender="customer", content="ممكن أشوف صورة حقيقية؟", timestamp=utc_now() - timedelta(minutes=15))
            ],
            last_message="ممكن أشوف صورة حقيقية؟",
            last_message_at=utc_now() - timedelta(minutes=15)
        )
        await chat1.insert()

        # Conversation 2: Complaint
        chat2 = Conversation(
            owner_id=owner_id,
            platform="instagram",
            external_id="layla_beauty",
            customer_name="ليلى كريم",
            is_open=True,
            unread_count=0,
            messages=[
                Message(sender="customer", content="الطلبية وصلت متأخر", timestamp=utc_now() - timedelta(days=1)),
                Message(sender="agent", content="نعتذر عن التأخير ليلى. ممكن نعطيكي شحن مجاني للطلبية القادمة", timestamp=utc_now() - timedelta(hours=20)),
                Message(sender="customer", content="تمام شكراً", timestamp=utc_now() - timedelta(hours=19))
            ],
            last_message="تمام شكراً",
            last_message_at=utc_now() - timedelta(hours=19)
        )
        await chat2.insert()
        
        # Conversation 3: Storefront Question
        chat3 = Conversation(
            owner_id=owner_id,
            platform="facebook",
            external_id="fb_omar",
            customer_name="عمر فاروق",
            is_open=True,
            unread_count=1,
            messages=[
                Message(sender="customer", content="هذا أصلي؟", timestamp=utc_now() - timedelta(minutes=5))
            ],
            last_message="هذا أصلي؟",
            last_message_at=utc_now() - timedelta(minutes=5)
        )
        await chat3.insert()
        
        print("Created sample conversations.")
    else:
        print("Conversations already exist for this user.")

    # --- 7. Procurement (Purchase Orders) ---
    existing_pos = await PurchaseOrder.find({"owner_id": owner_id}).count()
    if existing_pos < 5:
        print("Seeding purchase orders...")
        
        # PO 1: Draft
        supplier = created_suppliers[0]
        wh = created_warehouses[0]
        p_items = []
        if created_products:
            p_items.append(PurchaseOrderItem(
                product_id=str(created_products[0].id),
                quantity=100,
                cost_price=created_products[0].cost_price
            ))
        
        po1 = PurchaseOrder(
            owner_id=owner_id,
            supplier_id=str(supplier.id),
            warehouse_id=str(wh.id),
            status=PurchaseOrderStatus.DRAFT,
            items=p_items,
            expected_delivery=utc_now() + timedelta(days=14),
            notes="مسودة أولية لمجموعة الخريف",
            created_at=utc_now()
        )
        await po1.insert()
        
        # PO 2: Arrived
        supplier2 = created_suppliers[1]
        p_items2 = []
        if len(created_products) > 1:
            p_items2.append(PurchaseOrderItem(
                product_id=str(created_products[1].id),
                quantity=500,
                cost_price=created_products[1].cost_price
            ))
            
        po2 = PurchaseOrder(
            owner_id=owner_id,
            supplier_id=str(supplier2.id),
            warehouse_id=str(wh.id),
            status=PurchaseOrderStatus.ARRIVED,
            items=p_items2,
            expected_delivery=utc_now() - timedelta(days=2),
            created_at=utc_now() - timedelta(days=30),
            updated_at=utc_now() - timedelta(days=2)
        )
        await po2.insert()
        
        print("Created sample purchase orders.")

    print(f"\nArabic database population complete for {user_email}!")
    print(f"Owner ID: {owner_id}")

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description='Populate database with Arabic sample data')
    parser.add_argument('--user-email', type=str, default='owner@nawa.com',
                        help='Email of the user to populate data for (default: owner@nawa.com)')
    args = parser.parse_args()
    
    asyncio.run(populate_ar(args.user_email))
