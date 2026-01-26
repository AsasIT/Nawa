"use client"

import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Sparkles, UserCheck, Search, ShoppingBag } from "lucide-react"
import { SourceIndicator, MessageSource } from "./source-indicator"
import { cn } from "@/lib/utils"

export type LeadStatus = "inquiry" | "negotiating" | "conversion" | "fulfilled";

interface ChatHeaderProps {
    customerName: string;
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
    customerInitials,
    customerAvatar,
    source,
    status,
    aiHandling = false,
    onTakeOver,
    onViewOrders
}: ChatHeaderProps) {

    const getStatusStyles = (s: LeadStatus) => {
        switch (s) {
            case "inquiry": return "bg-purple-50 text-purple-700 border-purple-200";
            case "negotiating": return "bg-amber-50 text-amber-700 border-amber-200";
            case "conversion": return "bg-blue-50 text-blue-700 border-blue-200";
            case "fulfilled": return "bg-emerald-50 text-emerald-700 border-emerald-200";
            default: return "bg-slate-100 text-slate-700 border-slate-200";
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
                        <h3 className="font-bold text-slate-900">{customerName}</h3>
                        <SourceIndicator source={source} className="scale-90" />
                        {aiHandling && (
                            <Badge variant="secondary" className="gap-1 bg-indigo-50 text-indigo-700 border-indigo-100 px-2 h-5 text-[10px]">
                                <Sparkles className="h-2.5 w-2.5" /> AI Handling
                            </Badge>
                        )}
                    </div>

                    <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className={cn("text-[10px] h-5 px-2 font-medium border capitalize", getStatusStyles(status))}>
                            {status}
                        </Badge>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-3">
                {aiHandling && (
                    <Button
                        onClick={onTakeOver}
                        size="sm"
                        className="bg-white border text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 shadow-sm transition-all"
                    >
                        <UserCheck className="mr-2 h-4 w-4 text-emerald-600" />
                        Take Over
                    </Button>
                )}

                <Button
                    variant="outline"
                    size="sm"
                    onClick={onViewOrders}
                    className="hidden sm:flex h-9 border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50"
                >
                    <ShoppingBag className="mr-2 h-4 w-4" />
                    Orders
                </Button>
            </div>
        </header>
    )
}
