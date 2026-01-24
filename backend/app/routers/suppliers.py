from fastapi import APIRouter, HTTPException, Body, status
from typing import List
from app.models.supplier import Supplier, SupplierCreate
from app.core.database import db
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=Supplier, status_code=status.HTTP_201_CREATED)
async def create_supplier(supplier: SupplierCreate):
    new_supplier = await Supplier(**supplier.dict()).insert()
    return new_supplier

@router.get("/", response_model=List[Supplier])
async def get_suppliers():
    return await Supplier.find_all().to_list()

@router.get("/{id}", response_model=Supplier)
async def get_supplier(id: str):
    if (supplier := await Supplier.get(id)) is not None:
        return supplier
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found")

@router.put("/{id}", response_model=Supplier)
async def update_supplier(id: str, supplier: SupplierCreate):
    req_supplier = {k: v for k, v in supplier.dict().items() if v is not None}
    
    if (existing_supplier := await Supplier.get(id)) is not None:
        await existing_supplier.set(req_supplier)
        return existing_supplier
        
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found")

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_supplier(id: str):
    if (supplier := await Supplier.get(id)) is not None:
        await supplier.delete()
        return
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found")
