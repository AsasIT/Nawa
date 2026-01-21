from fastapi import APIRouter, HTTPException, Body
from typing import List
from app.models.product import Product, ProductCreate
from app.core.database import db

router = APIRouter()

@router.post("/", response_model=Product)
async def create_product(product: ProductCreate):
    new_product = await db.get_db().products.insert_one(product.dict())
    created_product = await db.get_db().products.find_one({"_id": new_product.inserted_id})
    return Product(**created_product)

@router.get("/", response_model=List[Product])
async def get_products():
    products = await db.get_db().products.find().to_list(1000)
    return [Product(**p) for p in products]
