import asyncio
import sys
from pathlib import Path
from httpx import AsyncClient, ASGITransport

# Add backend directory to path
sys.path.append(str(Path(__file__).parent))

from app.main import app
async def verify_auth():
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as ac:
        # 1. Register a new user
        email = "newuser@example.com"
        password = "securepassword"
        payload = {
            "email": email,
            "password": password,
            "full_name": "New User",
            "is_superuser": False
        }
        
        print(f"Testing Registration for {email}...")
        response = await ac.post("/auth/register", json=payload)
        
        if response.status_code == 200:
            print("Registration successful.")
            data = response.json()
            if data["email"] == email:
                print("User data verified.")
        elif response.status_code == 400 and "already exists" in response.text:
             print("User already exists (skipping registration).")
        else:
            print(f"Registration failed: {response.status_code} - {response.text}")
            return

        # 2. Login
        print("Testing Login...")
        login_data = {
            "username": email,
            "password": password
        }
        response = await ac.post("/auth/login", data=login_data)
        
        if response.status_code == 200:
            print("Login successful.")
            token = response.json().get("access_token")
            if token:
                print("Access token received.")
            else:
                 print("Access token missing.")
        else:
            print(f"Login failed: {response.status_code} - {response.text}")

if __name__ == "__main__":
    # We need to manually trigger startup event because we are not using uvicorn here
    # but httpx with ASGI app usually handles it if using LifespanManager.
    # For simplicity, we can rely on main.py's startup if we run via uvicorn in background,
    # OR simpler: just start the server separately and run curl tests.
    # BUT, to keep it self-contained python script:
    
    # HACK: Manually connect DB since we are importing app
    import asyncio
    from beanie import init_beanie
    from app.models import User, Product, Order
    from app.core.config import settings
    from motor.motor_asyncio import AsyncIOMotorClient
    from app.core.database import db

    async def main():
        db.client = AsyncIOMotorClient(settings.MONGODB_URL)
        await init_beanie(database=db.get_db(), document_models=[User, Product, Order])
        
        await verify_auth()

    asyncio.run(main())
