"use client"

import { BarcodeRenderer } from "./barcode-renderer"
import { SkuDisplay } from "./sku-display"
import { cn } from "@/lib/utils"

interface StickerPreviewProps {
    productName: string;
    sku: string;
    price?: string;
    showPrice?: boolean;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

// Label size presets (in mm, rendered at scale)
const LABEL_SIZES = {
    sm: { width: 150, height: 90, scale: 0.75 },   // 40x24mm scaled
    md: { width: 200, height: 120, scale: 1 },     // 50x30mm standard
    lg: { width: 280, height: 168, scale: 1.4 },   // 70x42mm large
};

export function StickerPreview({
    productName,
    sku,
    price,
    showPrice = false,
    size = 'md',
    className
}: StickerPreviewProps) {
    const dimensions = LABEL_SIZES[size];

    return (
        <div
            className={cn(
                "relative bg-white border-2 border-dashed border-slate-300 rounded-lg overflow-hidden",
                "flex flex-col items-center justify-between p-3",
                "shadow-inner",
                className
            )}
            style={{
                width: dimensions.width,
                height: dimensions.height,
                fontFamily: 'JetBrains Mono, system-ui, sans-serif',
            }}
        >
            {/* Corner cut marks */}
            <div className="absolute top-0 left-0 w-2 h-2 border-l-2 border-t-2 border-slate-400" />
            <div className="absolute top-0 right-0 w-2 h-2 border-r-2 border-t-2 border-slate-400" />
            <div className="absolute bottom-0 left-0 w-2 h-2 border-l-2 border-b-2 border-slate-400" />
            <div className="absolute bottom-0 right-0 w-2 h-2 border-r-2 border-b-2 border-slate-400" />

            {/* Product Name */}
            <div className="text-center w-full px-1">
                <p
                    className="font-semibold text-slate-900 truncate leading-tight"
                    style={{ fontSize: 11 * dimensions.scale }}
                >
                    {productName || 'Product Name'}
                </p>
            </div>

            {/* Barcode */}
            <div className="flex-1 flex items-center justify-center w-full">
                {sku ? (
                    <BarcodeRenderer
                        data={sku}
                        options={{
                            moduleWidth: Math.max(1, Math.floor(1.5 * dimensions.scale)),
                            height: Math.floor(35 * dimensions.scale),
                            quietZone: 5,
                            includeText: false,
                            backgroundColor: 'transparent',
                        }}
                        showError={false}
                    />
                ) : (
                    <div
                        className="flex items-center justify-center text-slate-300"
                        style={{ height: 35 * dimensions.scale }}
                    >
                        <span className="text-xs">No SKU</span>
                    </div>
                )}
            </div>

            {/* SKU Text */}
            <div className="text-center w-full">
                <SkuDisplay
                    sku={sku}
                    showSegments={false}
                    size="sm"
                    className="text-slate-700"
                />
            </div>

            {/* Price (optional) */}
            {showPrice && price && (
                <div
                    className="font-bold text-slate-900 mt-1"
                    style={{ fontSize: 14 * dimensions.scale }}
                >
                    {price}
                </div>
            )}
        </div>
    );
}

/**
 * Sticker sheet preview (print preview with multiple labels)
 */
export function StickerSheet({
    items,
    columns = 3,
    className
}: {
    items: Array<{ productName: string; sku: string; price?: string }>;
    columns?: number;
    className?: string;
}) {
    return (
        <div
            className={cn(
                "grid gap-2 p-4 bg-slate-100 rounded-xl",
                className
            )}
            style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
        >
            {items.map((item, index) => (
                <StickerPreview
                    key={index}
                    productName={item.productName}
                    sku={item.sku}
                    price={item.price}
                    showPrice={!!item.price}
                    size="sm"
                />
            ))}
        </div>
    );
}

/**
 * Minimal label for inline preview
 */
export function MiniLabel({ sku, className }: { sku: string; className?: string }) {
    return (
        <div
            className={cn(
                "inline-flex flex-col items-center gap-1 p-2 bg-white border border-slate-200 rounded",
                className
            )}
        >
            <BarcodeRenderer
                data={sku}
                options={{
                    moduleWidth: 1,
                    height: 24,
                    quietZone: 3,
                    includeText: false,
                    backgroundColor: 'transparent',
                }}
                showError={false}
            />
            <span
                className="text-[9px] font-mono text-slate-600 tracking-tight"
                style={{ fontFamily: 'JetBrains Mono, monospace' }}
            >
                {sku}
            </span>
        </div>
    );
}
