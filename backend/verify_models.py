import sys
from pathlib import Path

# Add backend directory to path so we can import app modules
sys.path.append(str(Path(__file__).parent))

try:
    from app.models import User, Product, Order
    print("Successfully imported User, Product, and Order models.")
    
    # Verify schemas can be generated (checks field validity)
    user_schema = User.model_json_schema()
    print("User schema generated successfully.")

    product_schema = Product.model_json_schema()
    print("Product schema generated successfully.")

    order_schema = Order.model_json_schema()
    print("Order schema generated successfully.")

except Exception as e:
    print(f"Error verifying models: {repr(e)}")
    sys.exit(1)
