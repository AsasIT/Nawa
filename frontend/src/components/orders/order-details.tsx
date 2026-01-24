"use client"

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Check, X, User, Package, CreditCard } from "lucide-react"
import { useTranslations } from "next-intl"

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
    const t = useTranslations('Orders');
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
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-[540px] overflow-y-auto max-h-[90vh]">
                <DialogHeader className="mb-4">
                    <div className="flex items-center justify-between">
                        <DialogTitle className="text-2xl">{t('details.title')}</DialogTitle>
                        <Badge className={getStatusColor(order.status)}>{t(`status.${order.status}` as any)}</Badge>
                    </div>
                    <DialogDescription>
                        ID: <span className="font-mono">{order._id}</span>
                        <br />
                        {t('details.placedOn')} {new Date(order.created_at).toLocaleString()}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Actions */}
                    {order.status === "pending" && (
                        <div className="flex space-x-2 rtl:space-x-reverse">
                            <Button className="flex-1 bg-green-600 hover:bg-green-700" onClick={() => onApprove(order._id)}>
                                <Check className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('details.approve')}
                            </Button>
                            <Button variant="destructive" className="flex-1" onClick={() => onRefuse(order._id)}>
                                <X className="mr-2 h-4 w-4 rtl:ml-2 rtl:mr-0" /> {t('details.refuse')}
                            </Button>
                        </div>
                    )}

                    <Separator />

                    {/* Customer Info */}
                    <div>
                        <h3 className="flex items-center text-lg font-semibold mb-3">
                            <User className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0 text-muted-foreground" />
                            {t('details.customerInfo')}
                        </h3>
                        <div className="grid grid-cols-1 gap-2 text-sm bg-muted/50 p-3 rounded-lg border">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('details.name')}</span>
                                <span className="font-medium">{order.customer_info.name}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('details.phone')}</span>
                                <span className="font-medium">{order.customer_info.phone}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">{t('details.address')}</span>
                                <span className="font-medium text-end max-w-[200px]">{order.customer_info.address}</span>
                            </div>
                        </div>
                    </div>

                    <Separator />

                    {/* Order Items */}
                    <div>
                        <h3 className="flex items-center text-lg font-semibold mb-3">
                            <Package className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0 text-muted-foreground" />
                            {t('details.items')}
                        </h3>
                        <div className="border rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-muted">
                                    <tr>
                                        <th className="px-4 py-2 text-start font-medium text-muted-foreground">{t('details.item')}</th>
                                        <th className="px-4 py-2 text-end font-medium text-muted-foreground">{t('details.qty')}</th>
                                        <th className="px-4 py-2 text-end font-medium text-muted-foreground">{t('details.price')}</th>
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
                                            <td className="px-4 py-2 text-end">{item.quantity}</td>
                                            <td className="px-4 py-2 text-end">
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
                            <CreditCard className="mr-2 h-5 w-5 rtl:ml-2 rtl:mr-0 text-muted-foreground" />
                            {t('details.paymentSummary')}
                        </h3>
                        <div className="bg-muted/50 p-4 rounded-lg border space-y-2">
                            <div className="flex justify-between items-center text-lg font-bold">
                                <span>{t('details.totalAmount')}</span>
                                <span>${order.total_amount.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    {/* Note if refused */}
                    {order.note && (
                        <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-200 dark:border-red-900 text-sm">
                            <span className="font-semibold text-red-700 dark:text-red-400">{t('details.refusalReason')} </span>
                            <span className="text-red-600 dark:text-red-300">{order.note}</span>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
