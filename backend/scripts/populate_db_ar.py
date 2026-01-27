import asyncio
import sys
import random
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

async def populate_ar():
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

    # --- 1. Users ---
    user = await User.find_one(User.email == "owner@nawa.com")
    if not user:
        user = User(
            email="owner@nawa.com",
            hashed_password="hashed_secret", # In real app use hash function
            full_name="مالك نواة",
            is_superuser=True
        )
        await user.insert()
        print("Created sample User.")
    else:
        print("Sample User already exists.")

    # --- 2. Warehouses ---
    warehouses_data = [
        {"name": "مركز بغداد الرئيسي", "address": "الكرادة، بغداد"},
        {"name": "مستودع البصرة", "address": "العشار، البصرة"},
        {"name": "مخازن أربيل", "address": "إمباير وورلد، أربيل"}
    ]
    created_warehouses = []
    for wh_data in warehouses_data:
        wh = await Warehouse.find_one(Warehouse.name == wh_data["name"])
        if not wh:
            wh = Warehouse(created_at=utc_now(), **wh_data)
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
        sup = await Supplier.find_one(Supplier.name == sup_data["name"])
        if not sup:
            sup = Supplier(created_at=utc_now(), **sup_data)
            await sup.insert()
            print(f"Created supplier: {sup.name}")
        created_suppliers.append(sup)

    # --- 4. Products ---
    products_data = [
        {
            "name": "فستان سهرة حريري",
            "category": "فساتين",
            "price": 85.0,
            "cost_price": 40.0,
            "stock_quantity": 30,
            "description": "فستان حريري أنيق مناسب للمناسبات المسائية.",
            "variants": [
                {"size": "S", "color": "أحمر", "stock": 10},
                {"size": "M", "color": "أحمر", "stock": 10},
                {"size": "L", "color": "أسود", "stock": 10}
            ]
        },
        {
            "name": "عباية عصرية",
            "category": "عبايات",
            "price": 60.0,
            "cost_price": 25.0,
            "stock_quantity": 100,
            "description": "عباية بتصميم عصري وقماش مريح.",
            "variants": [
                {"size": "Free", "color": "أسود", "stock": 100}
            ]
        },
        {
            "name": "قميص قطني كلاسيكي",
            "category": "بناطيل",
            "price": 25.0,
            "cost_price": 10.0,
            "stock_quantity": 200,
            "description": "قميص قطني فاخر.",
            "variants": [
                {"size": "S", "color": "أبيض", "stock": 50},
                {"size": "M", "color": "أبيض", "stock": 50},
                {"size": "L", "color": "أبيض", "stock": 50},
                {"size": "XL", "color": "أسود", "stock": 50}
            ]
        },
        {
            "name": "بنطلون جينز",
            "category": "بناطيل",
            "price": 45.0,
            "cost_price": 18.0,
            "stock_quantity": 80,
            "description": "جينز بخصر عالي.",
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
        # Generate SKUs for variants to ensure matching
        if "variants" in prod_data:
            for v in prod_data["variants"]:
                # Simple SKU generation: Name-Size-Color
                # Ensure no spaces in SKU for cleaner look, though logic allows it
                safe_name = prod_data["name"].replace(" ", "-")
                v["sku"] = f"{safe_name}-{v.get('size', 'Free')}-{v.get('color', 'Any')}"

        prod = await Product.find_one(Product.name == prod_data["name"])
        if not prod:
            prod = Product(**prod_data) # Beanie handles defaults
            await prod.insert()
            print(f"Created product: {prod.name}")
        created_products.append(prod)

    # --- 5. Orders ---
    existing_orders = await Order.find_all().count()
    if existing_orders < 30:
        print("Seeding robust order data...")
        users_list = [
            {"name": "زهراء أحمد", "phone": "+964770123456", "address": "المنصور، بغداد"},
            {"name": "ليلى كريم", "phone": "+964780987654", "address": "الكرادة، بغداد"},
            {"name": "عمر فاروق", "phone": "+964750555666", "address": "الجادرية، بغداد"},
            {"name": "نور علي", "phone": "+964771222333", "address": "مركز البصرة"},
            {"name": "حسن محمد", "phone": "+964790111222", "address": "أربيل، شارع 100"}
        ]
        
        sources = ["Facebook", "Instagram", "WhatsApp", "Storefront", "TikTok"]
        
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
                    variant_sku = variant.sku
                
                order_items.append({
                    "product_id": str(prod.id),
                    "variant_sku": variant_sku,
                    "quantity": qty,
                    "price": price
                })
                total_amount += (price * qty)
            
            # Ensure diverse statuses
            statuses = ["pending", "approved", "shipped", "delivered", "refused"]
            status = random.choice(statuses)

            order = Order(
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
                note="يرجى الاتصال قبل التوصيل" if random.random() > 0.8 else None
            )
            await order.insert()
        print("Created 50 sample orders.")
    else:
        print("Orders already exist, skipping.")

    # --- 6. Conversations (Chat) ---
    existing_chats = await Conversation.find_all().count()
    if existing_chats < 5:
        print("Seeding conversations...")
        
        # Conversat 1: Active Inquiry
        chat1 = Conversation(
            platform="whatsapp",
            external_id="+964770123456",
            customer_name="زهراء أحمد",
            customer_avatar=None,
            is_open=True,
            unread_count=2,
            messages=[
                Message(sender="customer", content="مرحباً، هل يتوفر الفستان الحريري باللون الأحمر؟", timestamp=utc_now() - timedelta(hours=2)),
                Message(sender="agent", content="أهلاً زهراء، نعم متوفر بمقاسات S و M.", timestamp=utc_now() - timedelta(hours=1, minutes=55)),
                Message(sender="customer", content="ممكن صورة حقيقية؟", timestamp=utc_now() - timedelta(minutes=15))
            ],
            last_message="ممكن صورة حقيقية؟",
            last_message_at=utc_now() - timedelta(minutes=15)
        )
        await chat1.insert()

        # Conversation 2: Complaint
        chat2 = Conversation(
            platform="instagram",
            external_id="layla_beauty",
            customer_name="ليلى كريم",
            is_open=True,
            unread_count=0,
            messages=[
                Message(sender="customer", content="طلبي تأخر في الوصول.", timestamp=utc_now() - timedelta(days=1)),
                Message(sender="agent", content="نعتذر عن ذلك ليلى. يمكننا تقديم توصيل مجاني للطلب القادم.", timestamp=utc_now() - timedelta(hours=20)),
                Message(sender="customer", content="تمام، شكراً.", timestamp=utc_now() - timedelta(hours=19))
            ],
            last_message="تمام، شكراً.",
            last_message_at=utc_now() - timedelta(hours=19)
        )
        await chat2.insert()
        
        # Conversation 3: Storefront Question
        chat3 = Conversation(
            platform="facebook",
            external_id="fb_omar",
            customer_name="عمر فاروق",
            is_open=True,
            unread_count=1,
            messages=[
                Message(sender="customer", content="هل هذا المنتج أصلي؟", timestamp=utc_now() - timedelta(minutes=5))
            ],
            last_message="هل هذا المنتج أصلي؟",
            last_message_at=utc_now() - timedelta(minutes=5)
        )
        await chat3.insert()
        
        print("Created sample conversations.")
    else:
        print("Conversations already exist.")

    # --- 7. Procurement (Purchase Orders) ---
    existing_pos = await PurchaseOrder.find_all().count()
    if existing_pos < 5:
        print("Seeding purchase orders...")
        
        # PO 1: Draft
        supplier = created_suppliers[0] # Istanbul
        wh = created_warehouses[0] # Baghdad
        p_items = []
        if created_products:
            p_items.append(PurchaseOrderItem(
                product_id=str(created_products[0].id),
                quantity=100,
                cost_price=created_products[0].cost_price
            ))
        
        po1 = PurchaseOrder(
            supplier_id=str(supplier.id),
            warehouse_id=str(wh.id),
            status=PurchaseOrderStatus.DRAFT,
            items=p_items,
            expected_delivery=utc_now() + timedelta(days=14),
            notes="مسودة تشكيلة الخريف",
            created_at=utc_now()
        )
        await po1.insert()
        
        # PO 2: Arrived
        supplier2 = created_suppliers[1] # China
        p_items2 = []
        if len(created_products) > 1:
            p_items2.append(PurchaseOrderItem(
                product_id=str(created_products[1].id),
                quantity=500,
                cost_price=created_products[1].cost_price
            ))
            
        po2 = PurchaseOrder(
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

    print("Database population complete!")

if __name__ == "__main__":
    asyncio.run(populate_ar())
