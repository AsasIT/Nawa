from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from beanie import init_beanie
from app.core.database import db
from app.models.chat import Conversation
from app.models import User, Product, Order, Category, Supplier, Warehouse, PurchaseOrder, Organization
from app.routers import auth, products, chat, orders, webhooks, dashboard, categories, suppliers, warehouses, purchase_orders, users

app = FastAPI(title="Nawa API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from fastapi.staticfiles import StaticFiles
import os

# Create uploads directory if it doesn't exist
os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

@app.on_event("startup")
async def startup():
    db.connect()
    await init_beanie(
        database=db.get_db(),
        document_models=[
            User,
            Product,
            Order,
            Conversation,
            Category,
            Supplier,
            Warehouse,
            PurchaseOrder,
            Organization
        ],
    )

@app.on_event("shutdown")
async def shutdown():
    db.disconnect()

@app.get("/")
async def root():
    return {"message": "Welcome to Nawa API"}

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(users.router, prefix="/users", tags=["users"])
app.include_router(products.router, prefix="/products", tags=["products"])
app.include_router(orders.router, prefix="/orders", tags=["orders"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])
app.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
app.include_router(categories.router, prefix="/categories", tags=["categories"])
app.include_router(suppliers.router, prefix="/suppliers", tags=["suppliers"])
app.include_router(warehouses.router, prefix="/warehouses", tags=["warehouses"])
app.include_router(purchase_orders.router, prefix="/procurement", tags=["procurement"])
