from fastapi import APIRouter, HTTPException, Body, status
from typing import List
from app.models.warehouse import Warehouse, WarehouseCreate

router = APIRouter()

@router.post("/", response_model=Warehouse, status_code=status.HTTP_201_CREATED)
async def create_warehouse(warehouse: WarehouseCreate):
    new_warehouse = await Warehouse(**warehouse.dict()).insert()
    return new_warehouse

@router.get("/", response_model=List[Warehouse])
async def get_warehouses():
    return await Warehouse.find_all().to_list()
