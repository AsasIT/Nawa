"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { BarcodeRenderer } from "@/components/products/barcode-renderer"
import { Printer, X, Package, MapPin } from "lucide-react"
import { useRef } from "react"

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

interface ShipmentLabelPreviewProps {
    order: Order | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export function ShipmentLabelPreview({ order, open, onOpenChange }: ShipmentLabelPreviewProps) {
    const labelRef = useRef<HTMLDivElement>(null);

    if (!order) return null;

    const handlePrint = () => {
        if (!labelRef.current) return;

        const printContent = labelRef.current.innerHTML;
        const printWindow = window.open('', '', 'width=600,height=800');

        if (printWindow) {
            printWindow.document.write(`
                <html>
                    <head>
                        <title>Shipment Label - ${order._id}</title>
                        <style>
                            body { font-family: system-ui, -apple-system, sans-serif; padding: 20px; background: #fff; margin: 0; display: flex; justify-content: center; }
                            .label-container { 
                                width: 100mm; 
                                height: 150mm; 
                                border: 2px solid #000; 
                                padding: 5mm; 
                                box-sizing: border-box; 
                                display: flex; 
                                flex-direction: column; 
                                position: relative;
                            }
                            .header { display: flex; justify-content: space-between; margin-bottom: 20px; border-bottom: 2px solid #000; padding-bottom: 15px; }
                            .sender { font-size: 10px; text-transform: uppercase; color: #555; }
                            .sender strong { display: block; font-size: 14px; color: #000; margin-bottom: 4px; }
                            .recipient { margin: 20px 0; padding: 15px; border: 1px dashed #ccc; border-radius: 8px; background: #f9f9f9; }
                            .recipient-label { font-size: 10px; text-transform: uppercase; color: #777; margin-bottom: 5px; }
                            .recipient-name { font-size: 18px; font-weight: bold; }
                            .recipient-address { font-size: 14px; margin-top: 5px; line-height: 1.4; }
                            .barcode-section { display: flex; flex-direction: column; align-items: center; justify-content: center; margin: auto 0 20px 0; }
                            .order-id { font-family: monospace; font-size: 14px; margin-top: 5px; }
                            .footer { border-top: 2px solid #000; requestAnimationFrame: 15px; display: flex; justify-content: space-between; align-items: flex-end; }
                            .date { font-size: 12px; }
                            .weight-placeholder { font-size: 14px; font-weight: bold; border: 2px solid #000; padding: 5px 10px; }
                            .route-code { font-size: 42px; font-weight: 900; line-height: 1; }
                            /* Hide elements not meant for print if any */
                            .no-print { display: none; }
                        </style>
                    </head>
                    <body>
                        ${printContent}
                        <script>
                            window.onload = function() { window.print(); window.close(); }
                        </script>
                    </body>
                </html>
            `);
            printWindow.document.close();
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl bg-slate-50/50">
                <DialogHeader>
                    <div className="flex items-center justify-between">
                        <DialogTitle className="flex items-center gap-2">
                            <Package className="h-5 w-5 text-indigo-600" />
                            Shipment Label Preview
                        </DialogTitle>
                        <Button onClick={handlePrint} size="sm" className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                            <Printer className="h-4 w-4" /> Print Label
                        </Button>
                    </div>
                </DialogHeader>

                <div className="flex justify-center p-6 bg-slate-200/50 rounded-xl overflow-auto max-h-[70vh]">
                    {/* Visual representation of the label - Scaled down slightly if needed, but keeping print dimensions */}
                    <div
                        ref={labelRef}
                        className="label-container bg-white shadow-lg relative text-slate-900"
                        style={{
                            width: '100mm',
                            height: '150mm',
                            padding: '6mm',
                            border: '1px solid #e2e8f0',
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                    >
                        {/* Header: Sender & Route */}
                        <div className="header flex justify-between border-b-2 border-slate-900 pb-4 mb-4" style={{ borderBottomWidth: '2px', borderColor: '#000' }}>
                            <div className="sender">
                                <span className="text-[10px] text-slate-500 uppercase tracking-wider block mb-1">From</span>
                                <strong className="block text-sm font-bold">NAWA STORE HQ</strong>
                                <span className="block text-[10px] text-slate-600 leading-tight">
                                    123 Fashion Blvd<br />
                                    Baghdad, Iraq
                                </span>
                            </div>
                            <div className="route">
                                <span className="route-code text-4xl font-black tracking-tighter">IRQ-BG</span>
                            </div>
                        </div>

                        {/* Recipient */}
                        <div className="recipient my-2">
                            <div className="text-[10px] text-slate-500 uppercase tracking-wider mb-1">Ship To:</div>
                            <div className="text-xl font-bold truncate">{order.customer_info.name}</div>
                            <div className="text-sm mt-1 leading-relaxed max-w-[80%]">
                                {order.customer_info.address}<br />
                                TEL: {order.customer_info.phone}
                            </div>
                        </div>

                        {/* Middle Info Details */}
                        <div className="grid grid-cols-2 gap-4 my-6 border-t border-b border-dashed border-slate-300 py-4">
                            <div>
                                <span className="text-[10px] text-slate-500 uppercase">Order Date</span>
                                <div className="text-sm font-semibold">
                                    {new Date(order.created_at).toLocaleDateString()}
                                </div>
                            </div>
                            <div className="text-end">
                                <span className="text-[10px] text-slate-500 uppercase">Weight (Est.)</span>
                                <div className="text-sm font-semibold">1.50 KG</div>
                            </div>
                        </div>

                        {/* Barcode Section - Pushed to bottom */}
                        <div className="mt-auto flex flex-col items-center justify-center pt-4">
                            <BarcodeRenderer
                                data={order._id}
                                options={{
                                    height: 80,
                                    moduleWidth: 2,
                                    fontSize: 14,
                                    includeText: false
                                }}
                                className="w-full max-w-[80%]"
                            />
                            <div className="text-xs font-mono mt-2 tracking-widest text-slate-600">
                                {order._id.toUpperCase()}
                            </div>
                            <div className="text-[10px] text-slate-400 mt-1 uppercase tracking-widest">
                                Code 128 Compliant
                            </div>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    )
}
