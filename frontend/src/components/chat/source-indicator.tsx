import { Facebook, Instagram, MessageCircle, ShoppingBag } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export type MessageSource = "whatsapp" | "instagram" | "facebook" | "storefront" | "tiktok";

interface SourceIndicatorProps {
    source: MessageSource;
    className?: string;
    showLabel?: boolean;
}

export function SourceIndicator({ source, className, showLabel = false }: SourceIndicatorProps) {
    const t = useTranslations('Chat.sources')

    const getIcon = () => {
        switch (source) {
            case "whatsapp": return <MessageCircle className="h-full w-full" />;
            case "instagram": return <Instagram className="h-full w-full" />;
            case "facebook": return <Facebook className="h-full w-full" />;
            case "storefront": return <ShoppingBag className="h-full w-full" />;
            case "tiktok": return <span className="font-bold text-[10px] leading-none">Tk</span>;
            default: return <MessageCircle className="h-full w-full" />;
        }
    }

    const getStyles = () => {
        switch (source) {
            case "whatsapp": return "text-emerald-500 bg-emerald-50 border-emerald-100";
            case "instagram": return "text-pink-500 bg-pink-50 border-pink-100";
            case "facebook": return "text-blue-600 bg-blue-50 border-blue-100";
            case "storefront": return "text-indigo-600 bg-indigo-50 border-indigo-100";
            case "tiktok": return "text-slate-900 bg-slate-100 border-slate-200";
            default: return "text-slate-500 bg-slate-50 border-slate-200";
        }
    }

    const getLabel = () => {
        switch (source) {
            case "whatsapp": return t('whatsapp');
            case "instagram": return t('instagram');
            case "facebook": return t('facebook');
            case "storefront": return t('storefront');
            case "tiktok": return t('tiktok');
            default: return t('unknown');
        }
    }

    return (
        <div className={cn("flex items-center gap-1.5", className)}>
            <div className={cn("h-5 w-5 p-1 rounded-md border flex items-center justify-center", getStyles())}>
                {getIcon()}
            </div>
            {showLabel && (
                <span className="text-xs font-medium text-slate-600">
                    {getLabel()}
                </span>
            )}
        </div>
    )
}
