from fastapi import APIRouter, HTTPException, Body
from typing import List
from app.models.product import Product, ProductCreate
from app.core.database import db
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=Product)
async def create_product(product: ProductCreate):
    new_product = await db.get_db().products.insert_one(product.dict())
    created_product = await db.get_db().products.find_one({"_id": new_product.inserted_id})
    return Product(**created_product)

@router.put("/{id}", response_model=Product)
async def update_product(id: str, product: ProductCreate):
    update_result = await db.get_db().products.update_one(
        {"_id": ObjectId(id)}, 
        {"$set": product.dict()}
    )
    if update_result.modified_count == 0 and update_result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
        
    updated_product = await db.get_db().products.find_one({"_id": ObjectId(id)})
    return Product(**updated_product)

@router.delete("/{id}")
async def delete_product(id: str):
    delete_result = await db.get_db().products.delete_one({"_id": ObjectId(id)})
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found")
    return {"message": "Product deleted successfully"}

@router.get("/", response_model=List[Product])
async def get_products():
    products = await db.get_db().products.find().to_list(1000)
    return [Product(**p) for p in products]

@router.get("/check-availability")
async def check_availability(sku: str = None, barcode: str = None):
    db_instance = db.get_db()
    if sku:
        # Check main product code and variant SKUs
        exists_main = await db_instance.products.find_one({"item_code": sku})
        exists_variant = await db_instance.products.find_one({"variants.sku": sku})
        if exists_main or exists_variant:
            return {"available": False, "field": "sku"}
            
    if barcode:
        # Check main product barcode and variant barcodes
        exists_main = await db_instance.products.find_one({"barcode": barcode})
        exists_variant = await db_instance.products.find_one({"variants.barcode": barcode})
        if exists_main or exists_variant:
            return {"available": False, "field": "barcode"}
            
    return {"available": True}
