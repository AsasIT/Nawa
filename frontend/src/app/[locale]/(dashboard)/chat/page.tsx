"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Phone, Video, MessageCircle, Paperclip, Smile, MoreVertical, Search, ShoppingBag, ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

// Enriched Types for UI
interface Message {
    sender: "customer" | "agent" | "system";
    content: string;
    timestamp: string;
}

interface Conversation {
    _id: string;
    platform: "whatsapp" | "instagram" | "facebook" | "tiktok";
    external_id: string;
    customer_name: string;
    customer_initials: string;
    customer_avatar?: string;
    status: "Private" | "Market-Ready" | "Storefront";
    last_message?: string;
    last_message_at: string;
    unread_count: number;
    is_online?: boolean; // Presence indicator
    messages: Message[];
}

// Mock Data for "Elite" Experience (since backend might be basic)
const MOCK_CONVERSATIONS: Conversation[] = [
    {
        _id: "c1",
        platform: "whatsapp",
        external_id: "+964770123456",
        customer_name: "Zahra Ahmed",
        customer_initials: "ZA",
        status: "Market-Ready",
        last_message: "Is the white silk dress available in size M?",
        last_message_at: new Date(Date.now() - 1000 * 60 * 2).toISOString(), // 2 mins ago
        unread_count: 2,
        is_online: true,
        messages: [
            { sender: "customer", content: "Hi! I saw your new collection on Instagram.", timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
            { sender: "agent", content: "Hello Zahra! Yes, the collection just dropped today. Anything specific you're looking for?", timestamp: new Date(Date.now() - 1000 * 60 * 55).toISOString() },
            { sender: "customer", content: "Is the white silk dress available in size M?", timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString() },
        ]
    },
    {
        _id: "c2",
        platform: "instagram",
        external_id: "@fashion_iq",
        customer_name: "Layla Kareem",
        customer_initials: "LK",
        status: "Private",
        last_message: "Thanks for the quick refund!",
        last_message_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        unread_count: 0,
        is_online: false,
        messages: [
            { sender: "agent", content: "We've processed that for you, Layla.", timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
            { sender: "customer", content: "Thanks for the quick refund!", timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString() },
        ]
    },
    {
        _id: "c3",
        platform: "facebook",
        external_id: "fb_12345",
        customer_name: "Omar F.",
        customer_initials: "OF",
        status: "Storefront",
        last_message: "When will my order #9921 ship?",
        last_message_at: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
        unread_count: 5,
        is_online: true,
        messages: [
            { sender: "customer", content: "When will my order #9921 ship?", timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString() },
        ]
    }
];

export default function ChatPage() {
    const t = useTranslations('Chat');
    const [conversations, setConversations] = useState<Conversation[]>(MOCK_CONVERSATIONS)
    const [selectedChatId, setSelectedChatId] = useState<string | null>("c1")
    const [newMessage, setNewMessage] = useState("")
    const [loading, setLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    const selectedConversation = conversations.find(c => c._id === selectedChatId)

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedChatId) return

        const msg: Message = {
            sender: "agent",
            content: newMessage,
            timestamp: new Date().toISOString()
        }

        const updatedConversations = conversations.map(c => {
            if (c._id === selectedChatId) {
                return {
                    ...c,
                    messages: [...c.messages, msg],
                    last_message: newMessage,
                    last_message_at: new Date().toISOString()
                }
            }
            return c
        })

        // Re-sort: Move active chat to top? (Optional, let's keep it simple for now)
        setConversations(updatedConversations)
        setNewMessage("")
    }

    const PlatformIcon = ({ platform }: { platform: string }) => {
        // Tiny visual indicators for platform
        return null;
    }

    // Helper to format "time ago" roughly
    const formatTime = (isoString: string) => {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.round(diffMs / 60000);
        const diffHrs = Math.round(diffMs / 3600000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHrs < 24) return `${diffHrs}h ago`;
        return date.toLocaleDateString();
    }

    return (
        <div className="flex flex-1 h-[calc(100vh-140px)] min-h-[600px] p-6 pt-2" style={{ backgroundColor: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div className="flex w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-scale-in">

                {/* Left Panel: Conversation List */}
                <div className="w-[350px] border-r border-slate-100 flex flex-col bg-white">

                    {/* Header & Search */}
                    <div className="p-5 border-b border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">{t('title')}</h2>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder="Search messages..."
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="pl-9 h-10 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-lg"
                            />
                        </div>
                    </div>

                    {/* List */}
                    <ScrollArea className="flex-1">
                        <div className="flex flex-col">
                            {conversations.map(chat => {
                                const isActive = selectedChatId === chat._id;
                                return (
                                    <div
                                        key={chat._id}
                                        onClick={() => setSelectedChatId(chat._id)}
                                        className={cn(
                                            "relative p-4 cursor-pointer transition-all border-b border-slate-50 hover:bg-slate-50/80 group",
                                            isActive ? "bg-blue-50/50 hover:bg-blue-50/60" : ""
                                        )}
                                    >
                                        {/* Active Indicator Line */}
                                        {isActive && (
                                            <div className="absolute left-0 top-0 bottom-0 w-[3px] bg-blue-600 rounded-r-full" />
                                        )}

                                        <div className="flex gap-3">
                                            {/* Avatar with Presence */}
                                            <div className="relative flex-shrink-0">
                                                <Avatar className="h-12 w-12 border border-slate-100">
                                                    <AvatarFallback className={cn("bg-slate-100 text-slate-600 font-semibold", isActive ? "bg-blue-100 text-blue-700" : "")}>
                                                        {chat.customer_initials}
                                                    </AvatarFallback>
                                                </Avatar>
                                                {chat.is_online && (
                                                    <span className="absolute bottom-0.5 right-0.5 block h-3 w-3 rounded-full ring-2 ring-white bg-green-500" />
                                                )}
                                            </div>

                                            {/* Info */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex justify-between items-baseline mb-0.5">
                                                    <h3 className={cn("text-sm font-semibold truncate", isActive ? "text-slate-900" : "text-slate-700")}>
                                                        {chat.customer_name}
                                                    </h3>
                                                    <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
                                                        {formatTime(chat.last_message_at)}
                                                    </span>
                                                </div>
                                                <p className={cn("text-sm truncate pr-2", isActive ? "text-blue-900/70 font-medium" : "text-slate-500")}>
                                                    {chat.last_message}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </ScrollArea>
                </div>

                {/* Right Panel: Active Chat */}
                {selectedConversation ? (
                    <div className="flex-1 flex flex-col bg-slate-50/30 relative">

                        {/* Chat Header */}
                        <header className="h-[73px] border-b border-slate-100 bg-white/80 backdrop-blur-sm flex items-center justify-between px-6 sticky top-0 z-10">
                            <div className="flex items-center gap-3">
                                <Avatar className="h-10 w-10 border border-slate-100">
                                    <AvatarFallback className="bg-indigo-50 text-indigo-700 font-bold">
                                        {selectedConversation.customer_initials}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-bold text-slate-900">{selectedConversation.customer_name}</h3>
                                        <Badge variant="secondary" className="text-[10px] h-5 px-1.5 font-medium bg-slate-100 text-slate-600 border-none">
                                            {selectedConversation.status}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-slate-500 flex items-center gap-1">
                                        {selectedConversation.platform} • {selectedConversation.is_online ? 'Active now' : 'Offline'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2">
                                <Button variant="outline" size="sm" className="hidden sm:flex h-9 border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-100 hover:bg-indigo-50">
                                    <ShoppingBag className="mr-2 h-4 w-4" />
                                    Orders
                                </Button>
                                <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-slate-600">
                                    <Phone className="h-4 w-4" />
                                </Button>
                                <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-slate-600">
                                    <Video className="h-4 w-4" />
                                </Button>
                            </div>
                        </header>

                        {/* Messages Area */}
                        <ScrollArea className="flex-1 p-6">
                            <div className="space-y-6 flex flex-col pb-4">
                                {/* Date Divider Example */}
                                <div className="flex justify-center">
                                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-widest bg-slate-100/50 px-3 py-1 rounded-full">
                                        Today
                                    </span>
                                </div>

                                {selectedConversation.messages.map((msg, idx) => {
                                    const isAgent = msg.sender === 'agent';
                                    return (
                                        <div key={idx} className={cn("flex w-full group", isAgent ? "justify-end" : "justify-start")}>
                                            <div className={cn("flex max-w-[75%] items-end gap-2", isAgent ? "flex-row-reverse" : "flex-row")}>

                                                {!isAgent && (
                                                    <Avatar className="h-6 w-6 border border-slate-100 mb-1">
                                                        <AvatarFallback className="text-[9px] bg-white text-slate-500">{selectedConversation.customer_initials}</AvatarFallback>
                                                    </Avatar>
                                                )}

                                                <div
                                                    className={cn(
                                                        "p-3.5 text-sm shadow-sm relative leading-relaxed",
                                                        isAgent
                                                            ? "bg-[#2563EB] text-white rounded-2xl rounded-tr-sm" // Electric Blue
                                                            : "bg-white text-slate-800 border border-slate-100 rounded-2xl rounded-tl-sm"
                                                    )}
                                                >
                                                    {msg.content}
                                                    <span className={cn(
                                                        "text-[9px] block text-end mt-1 font-medium",
                                                        isAgent ? "text-blue-200" : "text-slate-400"
                                                    )}>
                                                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </ScrollArea>

                        {/* Input Area (Glassmorphism) */}
                        <div className="p-4 bg-white/80 backdrop-blur-md border-t border-slate-100 sticky bottom-0">
                            <div className="relative flex items-end gap-2 bg-white border border-slate-200 rounded-xl p-2 shadow-sm focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-lg shrink-0">
                                    <Paperclip className="h-5 w-5" />
                                </Button>
                                <Input
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                    placeholder={t('typeReply')}
                                    className="border-none shadow-none focus-visible:ring-0 p-2 min-h-[40px] max-h-[120px] resize-none text-slate-800 placeholder:text-slate-400"
                                    autoFocus
                                />
                                <div className="flex gap-1 shrink-0">
                                    <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-yellow-500 rounded-lg">
                                        <Smile className="h-5 w-5" />
                                    </Button>
                                    <Button onClick={handleSendMessage} size="icon" className="h-9 w-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-all hover:scale-105 active:scale-95">
                                        <Send className="h-4 w-4 ml-0.5" />
                                    </Button>
                                </div>
                            </div>
                            <div className="text-center mt-2">
                                <span className="text-[10px] text-slate-400">Press <kbd className="font-sans font-semibold">Enter</kbd> to send</span>
                            </div>
                        </div>

                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/30">
                        <div className="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <MessageCircle className="h-10 w-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">No chat selected</h3>
                        <p className="text-slate-500 max-w-sm mx-auto">
                            Choose a conversation from the list to view history and send messages.
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
