"use client"

import { cn } from "@/lib/utils"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { useTranslations } from "next-intl"
import { useEffect, useRef } from "react"

export interface Message {
    id?: string;
    sender: "customer" | "agent" | "system" | "ai";
    content: string;
    timestamp: string;
    status?: "sent" | "delivered" | "read";
    attachments?: {
        name: string;
        url: string;
        type: 'image' | 'video' | 'file';
    }[];
}

interface MessageListProps {
    messages: Message[];
    customerInitials: string;
    className?: string;
}

export function MessageList({ messages, customerInitials, className }: MessageListProps) {
    const t = useTranslations('Chat');
    const bottomRef = useRef<HTMLDivElement>(null);

    // Auto-scroll to bottom
    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (!messages || messages.length === 0) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
                <p className="text-sm">{t('empty')}</p>
            </div>
        )
    }

    return (
        <ScrollArea className={cn("flex-1 p-6 bg-slate-50/50", className)}>
            <div className="space-y-6 flex flex-col pb-4">
                {/* Simplified Date Divider */}
                <div className="flex justify-center sticky top-0 z-10">
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest bg-slate-100/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-200/50">
                        {t('today')}
                    </span>
                </div>

                {messages.map((msg, idx) => {
                    const isAgent = msg.sender === 'agent' || msg.sender === 'ai';
                    const isAI = msg.sender === 'ai';

                    return (
                        <div key={idx} className={cn("flex w-full group animate-in slide-in-from-bottom-2 fade-in duration-300", isAgent ? "justify-end" : "justify-start")}>
                            <div className={cn("flex max-w-[85%] sm:max-w-[75%] items-end gap-2", isAgent ? "flex-row-reverse" : "flex-row")}>

                                {/* Avatar for Customer Only */}
                                {!isAgent && (
                                    <Avatar className="h-6 w-6 border border-slate-100 mb-1 flex-shrink-0">
                                        <AvatarFallback className="text-[9px] bg-white text-slate-500 font-medium">{customerInitials}</AvatarFallback>
                                    </Avatar>
                                )}

                                <div className="flex flex-col gap-1">
                                    {isAI && (
                                        <span className="text-[9px] text-indigo-500 font-semibold ml-auto mr-1 flex items-center gap-1">
                                            ✨ {t('aiAssistant')}
                                        </span>
                                    )}
                                    <div
                                        className={cn(
                                            "p-3.5 text-sm shadow-sm relative leading-relaxed",
                                            isAgent
                                                ? isAI
                                                    ? "bg-indigo-600 text-white rounded-2xl rounded-tr-sm" // AI Color
                                                    : "bg-blue-600 text-white rounded-2xl rounded-tr-sm" // Human Agent Color
                                                : "bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-sm"
                                        )}
                                    >
                                        {msg.content}
                                        {msg.attachments && msg.attachments.length > 0 && (
                                            <div className="mt-2 space-y-1">
                                                {msg.attachments.map((att, i) => (
                                                    <div key={i} className="flex items-center gap-2 bg-black/5 p-2 rounded-lg text-xs">
                                                        <span className="font-medium opacity-70 underline truncate max-w-[150px]">{att.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                    <span className={cn(
                                        "text-[9px] font-medium opacity-60 px-1",
                                        isAgent ? "text-end" : "text-start"
                                    )}>
                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )
                })}
                <div ref={bottomRef} />
            </div>
        </ScrollArea>
    )
}
