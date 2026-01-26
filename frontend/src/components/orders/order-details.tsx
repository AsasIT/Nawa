"use client"

import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetFooter,
    SheetClose
} from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Check, X, User, Package, CreditCard, Clock, MapPin, Phone, Mail, Printer } from "lucide-react"
import { useTranslations } from "next-intl"
import { ScrollArea } from "@/components/ui/scroll-area"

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
    onPrintLabel?: () => void;
}

export function OrderDetails({ order, open, onOpenChange, onApprove, onRefuse, onPrintLabel }: OrderDetailsProps) {
    const t = useTranslations('Orders');

    if (!order) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "approved": return "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200";
            case "refused": return "bg-red-100 text-red-700 hover:bg-red-200 border-red-200";
            case "shipped": return "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200";
            default: return "bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200";
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="w-full sm:max-w-xl p-0 flex flex-col bg-white">
                {/* Header */}
                <div className="p-6 border-b border-slate-100 bg-slate-50/50">
                    <div className="flex items-center justify-between mb-2">
                        <SheetTitle className="text-xl font-bold text-slate-900">{t('details.title')} <span className="text-slate-400 font-normal">#{order._id.slice(-6)}</span></SheetTitle>
                        <Badge variant="outline" className={`px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wide border ${getStatusColor(order.status)}`}>
                            {t(`status.${order.status}` as any)}
                        </Badge>
                    </div>
                    <SheetDescription className="flex items-center gap-2 text-sm text-slate-500">
                        <Clock className="h-3.5 w-3.5" />
                        {t('details.placedOn')} {formatDate(order.created_at)}
                    </SheetDescription>
                </div>

                <div className="absolute top-6 right-6 flex items-center gap-2">
                    {onPrintLabel && (
                        <Button variant="outline" size="icon" className="h-8 w-8 text-slate-500 hover:text-indigo-600 border-slate-200" onClick={onPrintLabel}>
                            <Printer className="h-4 w-4" />
                        </Button>
                    )}
                </div>

                <ScrollArea className="flex-1">
                    <div className="p-6 space-y-8">
                        {/* Customer Section */}
                        <section>
                            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                <User className="h-4 w-4 text-slate-500" />
                                {t('details.customerInfo')}
                            </h3>
                            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3">
                                <div className="flex items-start gap-3">
                                    <div className="h-10 w-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-400 font-semibold text-lg">
                                        {order.customer_info.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-medium text-slate-900">{order.customer_info.name}</div>
                                        <div className="text-sm text-slate-500">{t('details.customer')}</div>
                                    </div>
                                </div>
                                <Separator className="bg-slate-200/60" />
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                                    <div className="flex items-center gap-2 text-slate-600">
                                        <Phone className="h-3.5 w-3.5 text-slate-400" />
                                        {order.customer_info.phone}
                                    </div>
                                    <div className="flex items-start gap-2 text-slate-600">
                                        <MapPin className="h-3.5 w-3.5 text-slate-400 mt-0.5" />
                                        {order.customer_info.address}
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Order Items */}
                        <section>
                            <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                                <Package className="h-4 w-4 text-slate-500" />
                                {t('details.items')}
                            </h3>
                            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                                <table className="w-full text-sm">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="px-4 py-3 text-start font-medium text-slate-600 text-xs uppercase tracking-wider">{t('details.item')}</th>
                                            <th className="px-4 py-3 text-end font-medium text-slate-600 text-xs uppercase tracking-wider">{t('details.qty')}</th>
                                            <th className="px-4 py-3 text-end font-medium text-slate-600 text-xs uppercase tracking-wider">{t('details.price')}</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {order.items.map((item, index) => (
                                            <tr key={index} className="bg-white">
                                                <td className="px-4 py-3">
                                                    <div className="font-medium text-slate-900">{item.product_id}</div>
                                                    {item.variant_sku && (
                                                        <div className="text-xs text-slate-500 font-mono mt-0.5">{item.variant_sku}</div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-end text-slate-600">{item.quantity}</td>
                                                <td className="px-4 py-3 text-end text-slate-900 font-medium">
                                                    ${item.price.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="bg-slate-50 border-t border-slate-200">
                                        <tr>
                                            <td colSpan={2} className="px-4 py-3 text-end font-semibold text-slate-700">{t('details.totalAmount')}</td>
                                            <td className="px-4 py-3 text-end font-bold text-slate-900 text-lg">${order.total_amount.toFixed(2)}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </section>

                        {/* Refusal Note */}
                        {order.note && order.status === 'refused' && (
                            <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-sm flex gap-3">
                                <div className="mt-0.5 text-red-600"><X className="h-4 w-4" /></div>
                                <div>
                                    <span className="font-semibold text-red-800 block mb-1">{t('details.refusalReason')}</span>
                                    <span className="text-red-700">{order.note}</span>
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>

                {/* Footer Actions */}
                {order.status === "pending" && (
                    <div className="p-6 border-t border-slate-100 bg-white">
                        <div className="grid grid-cols-2 gap-3">
                            <Button
                                variant="outline"
                                className="text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700 h-11"
                                onClick={() => onRefuse(order._id)}
                            >
                                <X className="mr-2 h-4 w-4" /> {t('details.refuse')}
                            </Button>
                            <Button
                                className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg transition-all h-11"
                                onClick={() => onApprove(order._id)}
                            >
                                <Check className="mr-2 h-4 w-4" /> {t('details.approve')}
                            </Button>
                        </div>
                    </div>
                )}
            </SheetContent>
        </Sheet>
    )
}
