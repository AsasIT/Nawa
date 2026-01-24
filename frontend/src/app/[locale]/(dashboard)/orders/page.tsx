"use client"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useEffect, useState } from "react"
import { Check, X, Eye } from "lucide-react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useTranslations } from "next-intl"

import { OrderDetails } from "@/components/orders/order-details"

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
    note?: string;
}

export default function OrdersPage() {
    const t = useTranslations('Orders');
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refuseOpen, setRefuseOpen] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [refusalReason, setRefusalReason] = useState("");

    // Order Details Sheet State
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    const fetchOrders = () => {
        setLoading(true);
        fetch("http://localhost:8000/orders/")
            .then((res) => res.json())
            .then((data) => {
                setOrders(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch orders", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleApprove = async (id: string) => {
        try {
            await fetch(`http://localhost:8000/orders/${id}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "approved" }),
            });
            setDetailsOpen(false); // Close details if open
            fetchOrders();
        } catch (error) {
            console.error("Failed to approve order", error);
        }
    };

    const openRefuseDialog = (id: string) => {
        setSelectedOrderId(id);
        setRefusalReason("");
        setRefuseOpen(true);
    }

    const openDetails = (order: Order) => {
        setSelectedOrder(order);
        setDetailsOpen(true);
    }

    const handleRefuse = async () => {
        if (!selectedOrderId) return;
        try {
            await fetch(`http://localhost:8000/orders/${selectedOrderId}/status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: "refused", reason: refusalReason }),
            });
            setRefuseOpen(false);
            setDetailsOpen(false); // Close details if open
            fetchOrders();
        } catch (error) {
            console.error("Failed to refuse order", error);
        }
    }

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved": return "bg-green-500 hover:bg-green-600";
            case "refused": return "bg-destructive hover:bg-destructive/90";
            case "shipped": return "bg-blue-500 hover:bg-blue-600";
            default: return "bg-secondary text-secondary-foreground hover:bg-secondary/80";
        }
    }

    // Proxy functions for the sheet to use
    const onRefuseFromSheet = (id: string) => {
        openRefuseDialog(id);
    }

    return (
        <div className="flex-1 space-y-4">
            <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="text-start">{t('columns.customer')}</TableHead>
                            <TableHead className="text-start">{t('columns.date')}</TableHead>
                            <TableHead className="text-start">{t('columns.total')}</TableHead>
                            <TableHead className="text-start">{t('columns.status')}</TableHead>
                            <TableHead className="text-end">{t('columns.actions')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">{t('loading')}</TableCell>
                            </TableRow>
                        ) : orders.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">{t('noOrders')}</TableCell>
                            </TableRow>
                        ) : (
                            orders.map((order) => (
                                <TableRow key={order._id}>
                                    <TableCell>
                                        <div className="font-medium">{order.customer_info.name}</div>
                                        <div className="text-xs text-muted-foreground">{order.customer_info.phone}</div>
                                    </TableCell>
                                    <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                                    <TableCell>${order.total_amount}</TableCell>
                                    <TableCell>
                                        <Badge className={getStatusColor(order.status)}>
                                            {t(`status.${order.status}` as any)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className="text-end space-x-2 rtl:space-x-reverse">
                                        {order.status === "pending" && (
                                            <>
                                                <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-green-600 border-green-200 hover:bg-green-50" onClick={(e) => { e.stopPropagation(); handleApprove(order._id); }}>
                                                    <Check className="h-4 w-4" />
                                                </Button>
                                                <Button size="sm" variant="outline" className="h-8 w-8 p-0 text-red-600 border-red-200 hover:bg-red-50" onClick={(e) => { e.stopPropagation(); openRefuseDialog(order._id); }}>
                                                    <X className="h-4 w-4" />
                                                </Button>
                                            </>
                                        )}
                                        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={() => openDetails(order)}>
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={refuseOpen} onOpenChange={setRefuseOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('dialog.refuseTitle')}</DialogTitle>
                        <DialogDescription>
                            {t('dialog.refuseDescription')}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <Label htmlFor="reason">{t('dialog.reasonLabel')}</Label>
                        <Textarea
                            id="reason"
                            placeholder={t('dialog.reasonPlaceholder')}
                            value={refusalReason}
                            onChange={(e) => setRefusalReason(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRefuseOpen(false)}>{t('dialog.cancel')}</Button>
                        <Button variant="destructive" onClick={handleRefuse}>{t('dialog.confirmRefuse')}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <OrderDetails
                order={selectedOrder}
                open={detailsOpen}
                onOpenChange={setDetailsOpen}
                onApprove={handleApprove}
                onRefuse={onRefuseFromSheet}
            />
        </div>
    )
}
