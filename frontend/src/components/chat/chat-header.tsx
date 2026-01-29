"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sparkles, UserCheck, Search, ShoppingBag } from "lucide-react"
import { SourceIndicator, MessageSource } from "./source-indicator"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

export type LeadStatus = "inquiry" | "negotiating" | "conversion" | "fulfilled";

interface ChatHeaderProps {
    customerName: string;
    customerUsername?: string;
    customerInitials: string;
    customerAvatar?: string;
    source: MessageSource;
    status: LeadStatus;
    aiHandling?: boolean;
    onTakeOver?: () => void;
    onViewOrders?: () => void;
}

export function ChatHeader({
    customerName,
    customerUsername,
    customerInitials,
    customerAvatar,
    source,
    status,
    aiHandling = false,
    onTakeOver,
    onViewOrders
}: ChatHeaderProps) {
    const t = useTranslations('Chat')

    const getStatusStyles = (s: LeadStatus) => {
        switch (s) {
            case "inquiry": return "bg-purple-50 text-purple-700 border-purple-200";
            case "negotiating": return "bg-amber-50 text-amber-700 border-amber-200";
            case "conversion": return "bg-blue-50 text-blue-700 border-blue-200";
            case "fulfilled": return "bg-emerald-50 text-emerald-700 border-emerald-200";
            default: return "bg-slate-100 text-slate-700 border-slate-200";
        }
    }

    const getStatusLabel = (s: LeadStatus) => {
        switch (s) {
            case "inquiry": return t('status.inquiry');
            case "negotiating": return t('status.negotiating');
            case "conversion": return t('status.conversion');
            case "fulfilled": return t('status.fulfilled');
            default: return s;
        }
    }

    return (
        <header className="h-[73px] border-b border-slate-100 bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-10">
            <div className="flex items-center gap-3">
                <Avatar className="h-10 w-10 border border-slate-100">
                    <AvatarImage src={customerAvatar} />
                    <AvatarFallback className="bg-slate-50 text-slate-600 font-bold">
                        {customerInitials}
                    </AvatarFallback>
                </Avatar>

                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="font-semibold text-slate-900">{customerName}</h2>
                        {customerUsername && (
                            <span className="text-xs text-slate-400 font-normal">@{customerUsername}</span>
                        )}
                        {aiHandling && (
                            <Badge variant="secondary" className="bg-purple-50 text-purple-700 border-purple-100 gap-1 h-5 px-1.5">
                                <Sparkles className="h-3 w-3" /> {t('header.aiHandling')}
                            </Badge>
                        )}
                        <Badge variant="outline" className={cn("capitalize font-normal h-5 px-1.5", getStatusStyles(status))}>
                            {getStatusLabel(status)}
                        </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                        <SourceIndicator source={source} showLabel className="text-xs text-slate-500" />
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                {aiHandling && (
                    <Button onClick={onTakeOver} variant="outline" size="sm" className="h-9 gap-2 text-purple-700 border-purple-200 hover:bg-purple-50">
                        <UserCheck className="h-4 w-4" />
                        {t('header.takeOver')}
                    </Button>
                )}
                <Button variant="ghost" size="icon" className="h-9 w-9 text-slate-400 hover:text-slate-600">
                    <Search className="h-4 w-4" />
                </Button>
                <Button onClick={onViewOrders} variant="outline" size="sm" className="h-9 gap-2 hidden md:flex">
                    <ShoppingBag className="h-4 w-4" />
                    {t('header.orders')}
                </Button>
            </div>
        </header>
    )
}
