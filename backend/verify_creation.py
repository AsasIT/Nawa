import asyncio
from app.models.product import Product
from app.db_config import init_db

async def verify_product():
    await init_db()
    # Find the product by name
    product = await Product.find_one(Product.name == "Topre Realforce")
    
    if not product:
        print("❌ Product 'Pro Mechanical Keyboard' not found.")
        return

    print(f"✅ Product found: {product.name}")
    print(f"   Price: {product.price} (Expected: 250.0)")
    print(f"   Price Currency: {product.price_currency} (Expected: USD)")
    print(f"   Cost Price: {product.cost_price} (Expected: 180.0)")
    print(f"   Cost Price Currency: {product.cost_price_currency} (Expected: IQD)")
    print(f"   Category: {product.category}")
    print(f"   Supplier: {product.supplier}")
    print(f"   Stock Quantity: {product.stock_quantity} (Expected: 25)")
    
    # Verify Variants
    print(f"   Variants count: {len(product.variants)} (Expected: 2)")
    for v in product.variants:
        print(f"      - {v.size} / {v.color} : Stock {v.stock}")
        print(f"        Images: {len(v.images)}")

    # Verify ID
    print(f"   Barcode: {product.barcode}")
    print(f"   Item Code: {product.item_code}")

    if len(product.variants) == 2 and product.stock_quantity == 25:
         print("✅ PRODUCT VERIFICATION SUCCESSFUL")
    else:
         print("❌ PRODUCT VERIFICATION FAILED: Data mismatch")

if __name__ == "__main__":
    asyncio.run(verify_product())
