"use client"

import { useMemo } from "react"
import { renderBarcodeSVG, getBarcodeDataURL, validateCode128Input, type BarcodeOptions } from "@/lib/barcode-engine"
import { cn } from "@/lib/utils"

interface BarcodeRendererProps {
    data: string;
    options?: BarcodeOptions;
    className?: string;
    showError?: boolean;
}

export function BarcodeRenderer({ data, options = {}, className, showError = true }: BarcodeRendererProps) {
    const { valid, invalidChars } = useMemo(() => validateCode128Input(data), [data]);

    const svgContent = useMemo(() => {
        if (!valid || !data) return null;

        try {
            return renderBarcodeSVG(data, {
                moduleWidth: 2,
                height: 50,
                quietZone: 10,
                includeText: true,
                fontSize: 12,
                fontFamily: 'JetBrains Mono, monospace',
                backgroundColor: '#ffffff',
                barColor: '#000000',
                ...options,
            });
        } catch (e) {
            console.error('Barcode rendering error:', e);
            return null;
        }
    }, [data, valid, options]);

    if (!data) {
        return (
            <div className={cn(
                "flex items-center justify-center p-4 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50",
                className
            )}>
                <span className="text-sm text-slate-400">Enter data to generate barcode</span>
            </div>
        );
    }

    if (!valid && showError) {
        return (
            <div className={cn(
                "flex flex-col items-center justify-center p-4 border-2 border-dashed border-red-200 rounded-lg bg-red-50",
                className
            )}>
                <span className="text-sm text-red-600 font-medium">Invalid characters</span>
                <span className="text-xs text-red-400 mt-1 font-mono">
                    {invalidChars.join(', ')}
                </span>
            </div>
        );
    }

    if (!svgContent) {
        return (
            <div className={cn(
                "flex items-center justify-center p-4 border-2 border-dashed border-slate-200 rounded-lg bg-slate-50",
                className
            )}>
                <span className="text-sm text-slate-400">Unable to render barcode</span>
            </div>
        );
    }

    return (
        <div
            className={cn("inline-block", className)}
            dangerouslySetInnerHTML={{ __html: svgContent }}
        />
    );
}

/**
 * Barcode as an image element (useful for printing)
 */
export function BarcodeImage({ data, options, className, alt = "Barcode" }: BarcodeRendererProps & { alt?: string }) {
    const dataUrl = useMemo(() => {
        const { valid } = validateCode128Input(data);
        if (!valid || !data) return null;

        try {
            return getBarcodeDataURL(data, options);
        } catch (e) {
            return null;
        }
    }, [data, options]);

    if (!dataUrl) {
        return null;
    }

    return (
        <img
            src={dataUrl}
            alt={alt}
            className={className}
        />
    );
}

/**
 * Compact barcode for inline display
 */
export function InlineBarcode({ data, className }: { data: string; className?: string }) {
    return (
        <BarcodeRenderer
            data={data}
            options={{
                moduleWidth: 1,
                height: 30,
                quietZone: 5,
                includeText: false,
            }}
            className={cn("max-w-[150px]", className)}
            showError={false}
        />
    );
}
