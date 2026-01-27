from fastapi import APIRouter, HTTPException, Body, status, Depends
from typing import List
from app.models.purchase_order import PurchaseOrder, PurchaseOrderCreate, PurchaseOrderStatus
from app.models.product import Product
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter()

@router.post("/", response_model=PurchaseOrder, status_code=status.HTTP_201_CREATED)
async def create_purchase_order(po: PurchaseOrderCreate, current_user: User = Depends(get_current_user)):
    po_dict = po.dict()
    po_dict["owner_id"] = str(current_user.id)
    new_po = await PurchaseOrder(**po_dict).insert()
    return new_po

@router.get("/", response_model=List[PurchaseOrder])
async def get_purchase_orders(current_user: User = Depends(get_current_user)):
    return await PurchaseOrder.find({"owner_id": str(current_user.id)}).to_list()

@router.get("/{id}", response_model=PurchaseOrder)
async def get_purchase_order(id: str, current_user: User = Depends(get_current_user)):
    po = await PurchaseOrder.get(id)
    if po and po.owner_id == str(current_user.id):
        return po
    raise HTTPException(status_code=404, detail=f"PO {id} not found or access denied")

@router.put("/{id}/status", response_model=PurchaseOrder)
async def update_status(id: str, status: PurchaseOrderStatus = Body(..., embed=True), current_user: User = Depends(get_current_user)):
    po = await PurchaseOrder.get(id)
    if not po or po.owner_id != str(current_user.id):
        raise HTTPException(status_code=404, detail="PO not found or access denied")
        
    old_status = po.status
    po.status = status
    await po.save()
    
    # Logic for moving to IN_STOCK (Increment inventory)
    if status == PurchaseOrderStatus.IN_STOCK and old_status != PurchaseOrderStatus.IN_STOCK:
        # Update product stocks (only for products owned by this user)
        for item in po.items:
            product = await Product.get(item.product_id)
            if product and product.owner_id == str(current_user.id):
                # TODO: Handle warehouse specific stock if we update Product model
                # For now, just increment global stock
                product.stock_quantity += item.received_quantity if item.received_quantity > 0 else item.quantity
                if product.variants and item.variant_sku:
                    for v in product.variants:
                        if v.sku == item.variant_sku:
                            v.stock += item.received_quantity if item.received_quantity > 0 else item.quantity
                await product.save()
                
    return po
