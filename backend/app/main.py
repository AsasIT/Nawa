from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from beanie import init_beanie
from app.core.database import db
from app.models.chat import Conversation
from app.models import User, Product, Order
from app.routers import auth, products, chat, orders, webhooks, dashboard

app = FastAPI(title="Nawa API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    db.connect()
    await init_beanie(
        database=db.get_db(),
        document_models=[
            User,
            Product,
            Order,
            Conversation
        ],
    )

@app.on_event("shutdown")
async def shutdown():
    db.disconnect()

@app.get("/")
async def root():
    return {"message": "Welcome to Nawa API"}

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(products.router, prefix="/products", tags=["products"])
app.include_router(orders.router, prefix="/orders", tags=["orders"])
app.include_router(chat.router, prefix="/chat", tags=["chat"])
app.include_router(webhooks.router, prefix="/webhooks", tags=["webhooks"])
app.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])
