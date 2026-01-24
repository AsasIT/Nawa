from fastapi import APIRouter, HTTPException, Body, status
from typing import List
from app.models.purchase_order import PurchaseOrder, PurchaseOrderCreate, PurchaseOrderStatus
from app.models.product import Product

router = APIRouter()

@router.post("/", response_model=PurchaseOrder, status_code=status.HTTP_201_CREATED)
async def create_purchase_order(po: PurchaseOrderCreate):
    new_po = await PurchaseOrder(**po.dict()).insert()
    return new_po

@router.get("/", response_model=List[PurchaseOrder])
async def get_purchase_orders():
    return await PurchaseOrder.find_all().to_list()

@router.get("/{id}", response_model=PurchaseOrder)
async def get_purchase_order(id: str):
    if (po := await PurchaseOrder.get(id)) is not None:
        return po
    raise HTTPException(status_code=404, detail=f"PO {id} not found")

@router.put("/{id}/status", response_model=PurchaseOrder)
async def update_status(id: str, status: PurchaseOrderStatus = Body(..., embed=True)):
    po = await PurchaseOrder.get(id)
    if not po:
        raise HTTPException(status_code=404, detail="PO not found")
        
    old_status = po.status
    po.status = status
    await po.save()
    
    # Logic for moving to IN_STOCK (Increment inventory)
    if status == PurchaseOrderStatus.IN_STOCK and old_status != PurchaseOrderStatus.IN_STOCK:
        # Update product stocks
        for item in po.items:
            product = await Product.get(item.product_id)
            if product:
                # TODO: Handle warehouse specific stock if we update Product model
                # For now, just increment global stock
                product.stock_quantity += item.received_quantity if item.received_quantity > 0 else item.quantity
                if product.variants and item.variant_sku:
                    for v in product.variants:
                        if v.sku == item.variant_sku:
                            # v.stock is string in current model? check Product model.
                             # In product.py: stock: int = 0 (Variant model)
                             # Wait, frontend sends it as string.
                             # Backend model: stock: int = 0
                            v.stock += item.received_quantity if item.received_quantity > 0 else item.quantity
                await product.save()
                
    return po
