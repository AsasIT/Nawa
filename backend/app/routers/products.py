from fastapi import APIRouter, HTTPException, Body, Depends
from typing import List
from app.models.product import Product, ProductCreate
from app.core.database import db
from app.core.deps import get_current_user
from app.models.user import User
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=Product)
async def create_product(product: ProductCreate, current_user: User = Depends(get_current_user)):
    product_dict = product.dict()
    product_dict["owner_id"] = str(current_user.id)  # Stamp with owner ID
    
    new_product = await db.get_db().products.insert_one(product_dict)
    created_product = await db.get_db().products.find_one({"_id": new_product.inserted_id})
    return Product(**created_product)

@router.put("/{id}", response_model=Product)
async def update_product(id: str, product: ProductCreate, current_user: User = Depends(get_current_user)):
    # Verify ownership before update
    existing = await db.get_db().products.find_one({"_id": ObjectId(id), "owner_id": str(current_user.id)})
    if not existing:
        raise HTTPException(status_code=404, detail="Product not found or access denied")
    
    update_result = await db.get_db().products.update_one(
        {"_id": ObjectId(id), "owner_id": str(current_user.id)}, 
        {"$set": product.dict()}
    )
    
    updated_product = await db.get_db().products.find_one({"_id": ObjectId(id)})
    return Product(**updated_product)

@router.delete("/{id}")
async def delete_product(id: str, current_user: User = Depends(get_current_user)):
    # Verify ownership before delete
    delete_result = await db.get_db().products.delete_one({"_id": ObjectId(id), "owner_id": str(current_user.id)})
    if delete_result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Product not found or access denied")
    return {"message": "Product deleted successfully"}

@router.get("/", response_model=List[Product])
async def get_products(current_user: User = Depends(get_current_user)):
    # Filter by owner
    products = await db.get_db().products.find({"owner_id": str(current_user.id)}).to_list(1000)
    return [Product(**p) for p in products]

@router.get("/check-availability")
async def check_availability(sku: str = None, barcode: str = None, current_user: User = Depends(get_current_user)):
    db_instance = db.get_db()
    owner_filter = {"owner_id": str(current_user.id)}
    
    if sku:
        # Check main product code and variant SKUs within user's products only
        exists_main = await db_instance.products.find_one({**owner_filter, "item_code": sku})
        exists_variant = await db_instance.products.find_one({**owner_filter, "variants.sku": sku})
        if exists_main or exists_variant:
            return {"available": False, "field": "sku"}
            
    if barcode:
        # Check main product barcode and variant barcodes within user's products only
        exists_main = await db_instance.products.find_one({**owner_filter, "barcode": barcode})
        exists_variant = await db_instance.products.find_one({**owner_filter, "variants.barcode": barcode})
        if exists_main or exists_variant:
            return {"available": False, "field": "barcode"}
            
    return {"available": True}
