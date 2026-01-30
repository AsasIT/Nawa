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
import { useEffect, useState, useMemo } from "react"
import { Check, X, Eye, ChevronRight, Search, SlidersHorizontal, Package, User as UserIcon } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { useTranslations, useLocale } from "next-intl"

import { OrderDetails } from "@/components/orders/order-details"
import { ShipmentLabelPreview } from "@/components/orders/shipment-label-preview"
import { Printer } from "lucide-react"
import { STORE_CURRENCY } from "@/config/store"
import { API_BASE_URL } from "@/lib/api-config";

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
    const locale = useLocale();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refuseOpen, setRefuseOpen] = useState(false);
    const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
    const [refusalReason, setRefusalReason] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    // Order Details Sheet State
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

    // Label Preview State
    const [labelOpen, setLabelOpen] = useState(false);
    const [labelOrder, setLabelOrder] = useState<Order | null>(null);

    const fetchOrders = () => {
        setLoading(true);
        const token = localStorage.getItem('token');
        const headers: HeadersInit = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        fetch(API_BASE_URL + "/orders/", { headers })
            .then((res) => {
                if (!res.ok) {
                    throw new Error('Failed to fetch orders');
                }
                return res.json();
            })
            .then((data) => {
                setOrders(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch orders", err);
                setOrders([]); // Set empty array on error to prevent filter error
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleApprove = async (id: string) => {
        try {
            await fetch(`${API_BASE_URL}/orders/${id}/status`, {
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

    const openLabel = (order: Order) => {
        setLabelOrder(order);
        setLabelOpen(true);
    }

    const handleRefuse = async () => {
        if (!selectedOrderId) return;
        try {
            await fetch(`${API_BASE_URL}/orders/${selectedOrderId}/status`, {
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

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "approved": return "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200";
            case "refused": return "bg-red-100 text-red-700 hover:bg-red-200 border-red-200";
            case "shipped": return "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200";
            default: return "bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200";
        }
    }

    // Proxy functions for the sheet to use
    const onRefuseFromSheet = (id: string) => {
        openRefuseDialog(id);
    }

    const filteredOrders = useMemo(() => {
        const query = searchQuery.toLowerCase();
        return orders.filter(o =>
            o.customer_info.name.toLowerCase().includes(query) ||
            o._id.toLowerCase().includes(query) ||
            o.customer_info.phone.includes(query)
        );
    }, [orders, searchQuery]);

    return (
        <div className="flex-1 min-h-screen" style={{ backgroundColor: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div className="max-w-7xl mx-auto px-6 py-8">

                {/* Breadcrumb */}
                <nav className="flex items-center gap-1.5 text-sm mb-2 animate-slide-up" aria-label="Breadcrumb">
                    <span className="text-slate-400">{t('breadcrumbs.dashboard')}</span>
                    <ChevronRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                    <span className="text-slate-600 font-medium">{t('title')}</span>
                </nav>

                {/* Header */}
                <header className="flex items-center justify-between mb-8 animate-slide-up" style={{ animationDelay: '50ms' }}>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('title')}</h1>
                    {/* Placeholder for future actions like export or manual order entry */}
                </header>

                {/* Search & Filter Bar */}
                <section className="flex items-center gap-3 mb-6 animate-slide-up" style={{ animationDelay: '100ms' }}>
                    <div className={`relative search-expandable ${isSearchFocused ? 'max-w-lg' : 'max-w-md'}`} style={{ flex: 1 }}>
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder={t('searchPlaceholder')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                            className="pl-10 pr-10 h-10 rounded-lg border-slate-200 bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                        />
                        {searchQuery && (
                            <button onClick={() => setSearchQuery("")} aria-label="Clear search" className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 transition-colors">
                                <X className="h-3.5 w-3.5 text-slate-400" />
                            </button>
                        )}
                    </div>
                    <Button variant="outline" className="h-10 px-4 gap-2 rounded-lg border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 shadow-sm btn-tactile">
                        <SlidersHorizontal className="h-4 w-4" /> {t('filter')}
                    </Button>
                </section>

                {/* Main Content Card */}
                <article className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-scale-in" style={{ animationDelay: '150ms' }}>
                    <Table>
                        <TableHeader>
                            <TableRow className="bg-slate-50/80 border-b border-slate-200">
                                <TableHead className="w-[280px] py-3.5 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.customer')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.date')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-end text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.total')}</TableHead>
                                <TableHead className="py-3.5 px-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.status')}</TableHead>
                                <TableHead className="py-3.5 px-6 text-end text-xs font-semibold text-slate-500 uppercase tracking-wider">{t('columns.actions')}</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                Array.from({ length: 5 }).map((_, i) => (
                                    <TableRow key={i} className="border-b border-slate-100">
                                        <TableCell colSpan={5} className="py-4 px-6">
                                            <div className="flex items-center gap-4">
                                                <div className="skeleton h-10 w-10 rounded-full" />
                                                <div className="space-y-2">
                                                    <div className="skeleton h-4 w-32" />
                                                    <div className="skeleton h-3 w-20" />
                                                </div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : filteredOrders.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-64 text-center">
                                        <div className="flex flex-col items-center gap-3 justify-center h-full">
                                            <div className="w-16 h-16 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center mb-1">
                                                <Package className="h-8 w-8 text-slate-300" />
                                            </div>
                                            <div className="text-center px-4">
                                                <p className="text-sm font-medium text-slate-800">{t('noOrders')}</p>
                                                <p className="text-xs text-slate-500 mt-1">{t('emptyDesc')}</p>
                                            </div>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                filteredOrders.map((order) => (
                                    <TableRow
                                        key={order._id}
                                        className="group hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-b-0 cursor-pointer"
                                        onClick={() => openDetails(order)}
                                    >
                                        <TableCell className="py-4 px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="h-10 w-10 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                                                    {order.customer_info.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-semibold text-sm text-slate-900">{order.customer_info.name}</span>
                                                    <span className="text-xs text-slate-500">{order.customer_info.phone}</span>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-center">
                                            <span className="text-sm text-slate-600">{new Date(order.created_at).toLocaleDateString(locale)}</span>
                                            <div className="text-[10px] text-slate-400">{new Date(order.created_at).toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' })}</div>
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-end">
                                            <span className="font-semibold text-sm text-slate-900">{STORE_CURRENCY.symbol}{order.total_amount.toLocaleString()}</span>
                                            <span className="text-xs text-slate-400 ml-1">{STORE_CURRENCY.code}</span>
                                        </TableCell>
                                        <TableCell className="py-4 px-4 text-center">
                                            <Badge variant="outline" className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${getStatusStyles(order.status)}`}>
                                                {t(`status.${order.status}` as any)}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="py-4 px-6 text-end">
                                            <div className="flex items-center justify-end gap-2" onClick={e => e.stopPropagation()}>
                                                {order.status === "pending" ? (
                                                    <>
                                                        <Button size="icon" variant="outline" className="h-8 w-8 text-emerald-600 border-slate-200 hover:bg-emerald-50 hover:border-emerald-200 transition-colors" key="approve-btn" onClick={() => handleApprove(order._id)}>
                                                            <Check className="h-4 w-4" />
                                                        </Button>
                                                        <Button size="icon" variant="outline" className="h-8 w-8 text-red-600 border-slate-200 hover:bg-red-50 hover:border-red-200 transition-colors" key="refuse-btn" onClick={() => openRefuseDialog(order._id)}>
                                                            <X className="h-4 w-4" />
                                                        </Button>
                                                    </>
                                                ) : (
                                                    <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-slate-700" onClick={() => openDetails(order)}>
                                                        <Eye className="h-4 w-4" />
                                                    </Button>
                                                )}
                                                <Button size="sm" variant="ghost" className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600" onClick={(e) => { e.stopPropagation(); openLabel(order); }}>
                                                    <Printer className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </article>

                {/* Footer Stats */}
                {!loading && filteredOrders.length > 0 && (
                    <footer className="flex items-center justify-between mt-4 text-sm text-slate-500 animate-slide-up" style={{ animationDelay: '300ms' }}>
                        <span>{t('showing', { count: filteredOrders.length, total: orders.length })}</span>
                    </footer>
                )}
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
                onPrintLabel={() => selectedOrder && openLabel(selectedOrder)}
            />

            <ShipmentLabelPreview
                order={labelOrder}
                open={labelOpen}
                onOpenChange={setLabelOpen}
            />
        </div>
    )
}
