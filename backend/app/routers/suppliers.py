from fastapi import APIRouter, HTTPException, Body, status, Depends
from typing import List
from app.models.supplier import Supplier, SupplierCreate
from app.core.database import db
from app.core.deps import get_current_user
from app.models.user import User
from bson import ObjectId

router = APIRouter()

@router.post("/", response_model=Supplier, status_code=status.HTTP_201_CREATED)
async def create_supplier(supplier: SupplierCreate, current_user: User = Depends(get_current_user)):
    supplier_dict = supplier.dict()
    supplier_dict["owner_id"] = str(current_user.id)
    new_supplier = await Supplier(**supplier_dict).insert()
    return new_supplier

@router.get("/", response_model=List[Supplier])
async def get_suppliers(current_user: User = Depends(get_current_user)):
    return await Supplier.find({"owner_id": str(current_user.id)}).to_list()

@router.get("/{id}", response_model=Supplier)
async def get_supplier(id: str, current_user: User = Depends(get_current_user)):
    supplier = await Supplier.get(id)
    if supplier and supplier.owner_id == str(current_user.id):
        return supplier
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found or access denied")

@router.put("/{id}", response_model=Supplier)
async def update_supplier(id: str, supplier: SupplierCreate, current_user: User = Depends(get_current_user)):
    req_supplier = {k: v for k, v in supplier.dict().items() if v is not None}
    
    existing_supplier = await Supplier.get(id)
    if existing_supplier and existing_supplier.owner_id == str(current_user.id):
        await existing_supplier.set(req_supplier)
        return existing_supplier
        
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found or access denied")

@router.delete("/{id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_supplier(id: str, current_user: User = Depends(get_current_user)):
    supplier = await Supplier.get(id)
    if supplier and supplier.owner_id == str(current_user.id):
        await supplier.delete()
        return
    raise HTTPException(status_code=404, detail=f"Supplier {id} not found or access denied")
