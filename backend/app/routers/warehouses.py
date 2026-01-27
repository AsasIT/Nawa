from fastapi import APIRouter, HTTPException, Body, status, Depends
from typing import List
from app.models.warehouse import Warehouse, WarehouseCreate
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/", response_model=Warehouse, status_code=status.HTTP_201_CREATED)
async def create_warehouse(warehouse: WarehouseCreate, current_user: User = Depends(get_current_user)):
    warehouse_dict = warehouse.dict()
    warehouse_dict["owner_id"] = str(current_user.id)
    new_warehouse = await Warehouse(**warehouse_dict).insert()
    return new_warehouse

@router.get("/", response_model=List[Warehouse])
async def get_warehouses(current_user: User = Depends(get_current_user)):
    return await Warehouse.find({"owner_id": str(current_user.id)}).to_list()
