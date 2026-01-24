from fastapi import APIRouter, HTTPException, Body, status
from typing import List
from app.models.category import Category, CategoryCreate
from app.core.database import db
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=Category, status_code=status.HTTP_201_CREATED)
async def create_category(category: CategoryCreate):
    new_category = await db.get_db().categories.insert_one(category.dict())
    created_category = await db.get_db().categories.find_one({"_id": new_category.inserted_id})
    return Category(**created_category)

@router.get("/", response_model=List[Category])
async def get_categories():
    categories = await db.get_db().categories.find().to_list(1000)
    return [Category(**c) for c in categories]

@router.get("/{id}", response_model=Category)
async def get_category(id: str):
    if (category := await db.get_db().categories.find_one({"_id": ObjectId(id)})) is not None:
        return Category(**category)
    raise HTTPException(status_code=404, detail=f"Category {id} not found")

@router.put("/{id}", response_model=Category)
async def update_category(id: str, category: CategoryCreate):
    category_dict = {k: v for k, v in category.dict().items() if v is not None}
    
    if len(category_dict) >= 1:
        update_result = await db.get_db().categories.update_one({"_id": ObjectId(id)}, {"$set": category_dict})
        
        if update_result.modified_count == 1:
            if (updated_category := await db.get_db().categories.find_one({"_id": ObjectId(id)})) is not None:
                return Category(**updated_category)
                
    if (existing_category := await db.get_db().categories.find_one({"_id": ObjectId(id)})) is not None:
        return Category(**existing_category)
        
    raise HTTPException(status_code=404, detail=f"Category {id} not found")

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_category(id: str):
    delete_result = await db.get_db().categories.delete_one({"_id": ObjectId(id)})
    if delete_result.deleted_count == 1:
        return
    raise HTTPException(status_code=404, detail=f"Category {id} not found")
