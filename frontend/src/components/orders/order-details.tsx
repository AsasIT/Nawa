"use client"

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Check, X, Truck, CreditCard, User, Package } from "lucide-react"

interface OrderItem {
    product_id: string;
    variant_sku?: string;
    quantity: number;
    price: number;
}

interface Order {
    _id: string;
    customer_info: {
        name: string;
        phone: string;
        address: string;
    };
    items: OrderItem[];
    total_amount: number;
    status: string;
    created_at: string;
    source?: string;
    note?: string;
}

interface OrderDetailsProps {
    order: Order | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onApprove: (id: string) => void;
    onRefuse: (id: string) => void;
}

export function OrderDetails({ order, open, onOpenChange, onApprove, onRefuse }: OrderDetailsProps) {
    if (!order) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved": return "bg-green-500 hover:bg-green-600";
            case "refused": return "bg-destructive hover:bg-destructive/90";
            case "shipped": return "bg-blue-500 hover:bg-blue-600";
            default: return "bg-secondary text-secondary-foreground hover:bg-secondary/80";
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="overflow-y-auto w-[400px] sm:w-[540px]">
                <SheetHeader className="mb-6">
                    <div className="flex items-center justify-between">
                        <SheetTitle className="text-2xl">Order Details</SheetTitle>
                        <Badge className={getStatusColor(order.status)}>{order.status}</Badge>
                    </div>
                    <SheetDescription>
                        ID: <span className="font-mono">{order._id}</span>
                        <br />
                        Placed on {new Date(order.created_at).toLocaleString()}
                    </SheetDescription>
                </SheetHeader>

                <div className="space-y-6">
                    {/* Actions */}
                    {order.status === "pending" && (
                        <div className="flex space-x-2">
                            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onApprove(order._id)}>
                                <Check className="mr-2 h-4 w-4" /> Approve Order
                            </Button>
                            <Button variant="destructive" className="flex-1" onClick={() => onRefuse(order._id)}>
                                <X className="mr-2 h-4 w-4" /> Refuse Order
                            </Button>
                        </div>
                    )}

                    <Separator />

                    {/* Customer Info */}
                    <div>
                        <h3 className="flex items-center text-lg font-semibold mb-3">
                            <User className="mr-2 h-5 w-5 text-muted-foreground" />
                            Customer Information
                        </h3>
                        <div className="grid grid-cols-1 gap-2 text-sm bg-muted/50 p-3 rounded-lg border">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Name:</span>
                                <span className="font-medium">{order.customer_info.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Phone:</span>
                                <span className="font-medium">{order.customer_info.phone}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Address:</span>
                                <span className="font-medium text-right max-w-[200px]">{order.customer_info.address}</span>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Order Items */}
                    <div>
                        <h3 className="flex items-center text-lg font-semibold mb-3">
                            <Package className="mr-2 h-5 w-5 text-muted-foreground" />
                            Order Items
                        </h3>
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="px-4 py-2 text-left font-medium text-muted-foreground">Item</th>
                                        <th className="px-4 py-2 text-right font-medium text-muted-foreground">Qty</th>
                                        <th className="px-4 py-2 text-right font-medium text-muted-foreground">Price</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {order.items.map((item, index) => (
                                        <tr key={index} className="bg-card">
                                            <td className="px-4 py-2">
                                                <div className="font-medium">{item.product_id}</div>
                                                {item.variant_sku && (
                                                    <div className="text-xs text-muted-foreground">SKU: {item.variant_sku}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-2 text-right">{item.quantity}</td>
                                            <td className="px-4 py-2 text-right">
                                                ${item.price.toFixed(2)}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <Separator />

                    {/* Financial Summary */}
                    <div>
                        <h3 className="flex items-center text-lg font-semibold mb-3">
                            <CreditCard className="mr-2 h-5 w-5 text-muted-foreground" />
                            Payment Summary
                        </h3>
                        <div className="bg-muted/50 p-4 rounded-lg border space-y-2">
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>Total Amount</span>
                                <span>${order.total_amount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Note if refused */}
                    {order.note && (
                        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-900 text-sm">
                            <span className="font-semibold text-red-700 dark:text-red-400">Refusal Reason: </span>
                            <span className="text-red-600 dark:text-red-300">{order.note}</span>
                        </div>
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
