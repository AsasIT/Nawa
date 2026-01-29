"use client"

import { useState, useEffect, useMemo, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, MessageCircle, Paperclip, Smile, MoreVertical, Search } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"
import EmojiPicker from 'emoji-picker-react';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { RefreshCw, CheckCheck, Settings } from "lucide-react"

import { apiFetch, getToken } from "@/lib/auth"

// Modular Components
import { ChatHeader, type LeadStatus } from "@/components/chat/chat-header"
import { MessageList, type Message } from "@/components/chat/message-list"
import { SourceIndicator, type MessageSource } from "@/components/chat/source-indicator"

interface Conversation {
    _id: string;
    // Multi-Channel Source Tracking
    platform: MessageSource;
    external_id: string;

    // Customer Info
    customer_name: string;
    customer_username?: string;
    customer_initials: string;
    customer_avatar?: string;

    // CRM Pipeline Status
    status: LeadStatus;

    // AI Logic
    ai_handling: boolean;
    ai_uncertainty?: number; // 0-1
    sentiment?: "positive" | "neutral" | "negative";

    // Message Content
    last_message?: string;
    last_message_at: string;
    unread_count: number;
    is_online?: boolean; // Presence (optional now, but good for CRM)
    messages: Message[];
}

export default function ChatPage() {
    const t = useTranslations('Chat');
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
    const [newMessage, setNewMessage] = useState("")
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState("")

    // WebSocket Ref
    const ws = useRef<WebSocket | null>(null);

    // Load conversations
    useEffect(() => {
        setLoading(true);
        apiFetch("/chat/conversations")
            .then(data => {
                if (Array.isArray(data)) {
                    const safeData = data.map((c: any) => ({
                        ...c,
                        status: c.status || 'inquiry',
                        ai_handling: c.ai_handling ?? false
                    }))
                    setConversations(safeData)
                    if (safeData.length > 0 && !selectedChatId) setSelectedChatId(safeData[0]._id)
                } else {
                    setConversations([])
                }
            })
            .catch(err => {
                console.error("Failed to load chats", err)
                setConversations([])
            })
            .finally(() => setLoading(false));
    }, [])

    // WebSocket Logic
    useEffect(() => {
        const token = getToken();
        if (!token) return;

        // Connect to Backend WebSocket
        // Using direct port 8000 for local dev to avoid Next.js proxy issues with WS
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const host = window.location.host; // Uses current host (e.g., localhost:3000 or production domain)
        const wsUrl = `${protocol}//${host}/api/chat/ws?token=${token}`;

        const socket = new WebSocket(wsUrl);

        socket.onopen = () => {
            console.log("WebSocket Connected");
        };

        socket.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                console.log("WS Data:", data);

                if (data.event === "reaction_updated") {
                    const { conversation_id, message_id, reactions } = data;
                    setConversations(prev => prev.map(c => {
                        if (c._id === conversation_id) {
                            return {
                                ...c,
                                messages: c.messages.map(m =>
                                    m.platform_message_id === message_id ? { ...m, reactions } : m
                                )
                            };
                        }
                        return c;
                    }));
                }

                if (data.event === "message_received" || data.event === "message_sent") {
                    const { conversation_id, message } = data;

                    setConversations(prev => {
                        const exists = prev.find(c => c._id === conversation_id);
                        if (exists) {
                            return prev.map(c => {
                                if (c._id === conversation_id) {
                                    // Avoid duplicates using platform_message_id if available
                                    const msgExists = c.messages.some(m =>
                                        (message.platform_message_id && m.platform_message_id === message.platform_message_id) ||
                                        (m.timestamp === message.timestamp && m.content === message.content)
                                    );
                                    if (msgExists) return c;

                                    return {
                                        ...c,
                                        messages: [...c.messages, message],
                                        last_message: message.content,
                                        last_message_at: message.timestamp,
                                        unread_count: data.event === "message_received" ? c.unread_count + 1 : c.unread_count,
                                        // Update customer name/avatar if payload has it (optional enhancement)
                                    };
                                }
                                return c;
                            });
                        } else {
                            // New Conversation - Ideally we fetch it or construct it.
                            // For now, trigger a reload or optimistic add if we had full convo data
                            // Simplest: Reload list briefly
                            apiFetch(`/chat/conversations/${conversation_id}`).then(newConv => {
                                setConversations(old => [newConv, ...old]);
                            });
                            return prev;
                        }
                    });
                }

            } catch (e) {
                console.error("WS Parse Error", e);
            }
        };

        socket.onclose = () => {
            console.log("WebSocket Disconnected");
        };

        ws.current = socket;

        return () => {
            socket.close();
        };
    }, []);

    const selectedConversation = conversations.find(c => c._id === selectedChatId)

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !selectedChatId) return

        const content = newMessage;
        setNewMessage("")

        // Optimistic Update is handled by WS "message_sent" event now?
        // Actually, to make it instant, keep optimistic update.
        // But backend sends "message_sent" event too, so we need to dedupe in WS handler.
        // See 'msgExists' check above.

        const tempMsg: Message = {
            sender: "agent",
            content: content,
            timestamp: new Date().toISOString()
        }

        setConversations(prev => prev.map(c => {
            if (c._id === selectedChatId) {
                return {
                    ...c,
                    messages: [...c.messages, tempMsg],
                    last_message: content,
                    last_message_at: new Date().toISOString(),
                    ai_handling: false
                }
            }
            return c
        }))

        try {
            await apiFetch(`/chat/conversations/${selectedChatId}/messages`, {
                method: "POST",
                body: JSON.stringify({ content })
            });
        } catch (error) {
            console.error("Failed to send message", error);
        }
    }

    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0 || !selectedChatId) return;

        const file = e.target.files[0];
        const msg: Message = {
            sender: "agent",
            content: `Sent a file: ${file.name}`,
            timestamp: new Date().toISOString(),
            attachments: [{
                name: file.name,
                url: URL.createObjectURL(file), // Temporary local preview
                type: file.type.startsWith('image/') ? 'image' : file.type.startsWith('video/') ? 'video' : 'file'
            }]
        };

        const updatedConversations = conversations.map(c => {
            if (c._id === selectedChatId) {
                return {
                    ...c,
                    messages: [...c.messages, msg],
                    last_message: `📎 ${file.name}`,
                    last_message_at: new Date().toISOString(),
                    ai_handling: false
                }
            }
            return c
        })

        setConversations(updatedConversations);

        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    const handleTakeOver = () => {
        if (!selectedConversation) return;

        // Toggle AI off
        const updatedConversations = conversations.map(c => {
            if (c._id === selectedConversation._id) {
                return { ...c, ai_handling: false }
            }
            return c
        })
        setConversations(updatedConversations);

        // In a real app, send API call to backend to switch modes
        console.log(`Agent took over chat ${selectedConversation._id}`);
    }

    // Priority Pinning Logic
    const sortedConversations = useMemo(() => {
        return [...conversations].sort((a, b) => {
            // Priority 1: High Uncertainty + AI Handling (Needs Help)
            const aRisk = (a.ai_handling && (a.ai_uncertainty || 0) > 0.7) ? 1 : 0;
            const bRisk = (b.ai_handling && (b.ai_uncertainty || 0) > 0.7) ? 1 : 0;
            if (aRisk !== bRisk) return bRisk - aRisk;

            // Priority 2: Negative Sentiment
            const aNeg = a.sentiment === 'negative' ? 1 : 0;
            const bNeg = b.sentiment === 'negative' ? 1 : 0;
            if (aNeg !== bNeg) return bNeg - aNeg;

            // Priority 3: Time
            return new Date(b.last_message_at).getTime() - new Date(a.last_message_at).getTime();
        });
    }, [conversations]);


    const filteredConversations = useMemo(() => {
        if (!searchQuery) return sortedConversations;
        return sortedConversations.filter(c =>
            c.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            c.last_message?.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }, [sortedConversations, searchQuery]);

    // Helper to format "time ago" roughly
    const formatTime = (isoString?: string) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.round(diffMs / 60000);
        const diffHrs = Math.round(diffMs / 3600000);

        if (diffMins < 1) return t('time.now');
        if (diffMins < 60) return `${diffMins}${t('time.m')}`;
        if (diffHrs < 24) return `${diffHrs}${t('time.h')}`;
        return date.toLocaleDateString();
    }

    return (
        <div className="flex flex-1 h-[calc(100vh-140px)] min-h-[600px] p-6 pt-2" style={{ backgroundColor: '#F9FAFB', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div className="flex w-full bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden animate-scale-in">

                {/* Left Panel: Conversation List */}
                <div className="w-[320px] lg:w-[380px] border-r border-slate-100 flex flex-col bg-white">

                    {/* Header & Search */}
                    <div className="p-5 border-b border-slate-100">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold tracking-tight text-slate-900">{t('title')}</h2>
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button size="icon" variant="ghost" className="h-8 w-8 text-slate-400">
                                        <MoreVertical className="h-4 w-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => window.location.reload()}>
                                        <RefreshCw className="mr-2 h-4 w-4" />
                                        <span>{t('refresh')}</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => {
                                        const updated = conversations.map(c => ({ ...c, unread_count: 0 }));
                                        setConversations(updated);
                                    }}>
                                        <CheckCheck className="mr-2 h-4 w-4" />
                                        <span>{t('markRead')}</span>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => window.location.href = '/settings'}>
                                        <Settings className="mr-2 h-4 w-4" />
                                        <span>{t('settings')}</span>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                            <Input
                                placeholder={t('search')}
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                className="pl-9 h-10 bg-slate-50 border-slate-200 focus:bg-white transition-all rounded-lg"
                            />
                        </div>
                    </div>

                    {/* List */}
                    <ScrollArea className="flex-1">
                        <div className="flex flex-col">
                            {loading ? (
                                <div className="p-8 text-center text-slate-400 text-sm">{t('loadingConversations')}</div>
                            ) : filteredConversations.length === 0 ? (
                                <div className="p-8 text-center text-slate-400 text-sm">{t('noConversations')}</div>
                            ) : (
                                filteredConversations.map(chat => {
                                    const isActive = selectedChatId === chat._id;
                                    const isRisk = (chat.ai_handling && (chat.ai_uncertainty || 0) > 0.7) || chat.sentiment === 'negative';

                                    return (
                                        <div
                                            key={chat._id}
                                            onClick={() => setSelectedChatId(chat._id)}
                                            className={cn(
                                                "relative p-4 cursor-pointer transition-all border-b border-slate-50 hover:bg-slate-50/80 group",
                                                isActive ? "bg-blue-50/50 hover:bg-blue-50/60" : "",
                                                isRisk ? "bg-red-50/30 hover:bg-red-50/50" : ""
                                            )}
                                        >
                                            {/* Priority/Risk Indicator */}
                                            {isRisk && (
                                                <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-red-400 rounded-r-md z-10" title="High Priority / Risk" />
                                            )}

                                            {/* Active Indicator Line (overrides risk if active) */}
                                            {isActive && (
                                                <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-blue-600 rounded-r-md z-10" />
                                            )}

                                            <div className="flex gap-3">
                                                {/* Avatar */}
                                                <div className="relative flex-shrink-0">
                                                    <Avatar className="h-12 w-12 border border-slate-100">
                                                        <AvatarImage src={chat.customer_avatar} />
                                                        <AvatarFallback className={cn(
                                                            "bg-slate-100 text-slate-600 font-semibold",
                                                            isActive ? "bg-blue-100 text-blue-700" : ""
                                                        )}>
                                                            {chat.customer_initials}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    {/* Source Icon Bubble */}
                                                    <div className="absolute -bottom-1 -right-1 ring-2 ring-white rounded-full bg-white">
                                                        <SourceIndicator source={chat.platform} className="scale-75" />
                                                    </div>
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
                                                    {isRisk && (
                                                        <span className="text-[10px] text-red-500 font-medium mt-1 inline-block bg-red-50 px-1.5 py-0.5 rounded">
                                                            {t('needsAttention')}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </ScrollArea>
                </div>

                {/* Right Panel: Active Chat */}
                {selectedConversation ? (
                    <div className="flex-1 flex flex-col bg-slate-50/30 relative">

                        <ChatHeader
                            customerName={selectedConversation.customer_name}
                            customerUsername={selectedConversation.customer_username}
                            customerInitials={selectedConversation.customer_initials}
                            customerAvatar={selectedConversation.customer_avatar}
                            source={selectedConversation.platform}
                            status={selectedConversation.status}
                            aiHandling={selectedConversation.ai_handling}
                            onTakeOver={handleTakeOver}
                            onViewOrders={() => { }}
                        />

                        {/* Messages Area */}
                        <MessageList
                            messages={selectedConversation.messages}
                            customerInitials={selectedConversation.customer_initials}
                        />

                        {/* Input Area (Glassmorphism) */}
                        <div className="p-4 bg-white/80 backdrop-blur-md border-t border-slate-100 sticky bottom-0">
                            {selectedConversation.ai_handling ? (
                                <div className="flex items-center justify-center p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl mb-2">
                                    <p className="text-sm text-indigo-600 flex items-center gap-2">
                                        {t('aiHandling')}
                                        <button onClick={handleTakeOver} className="font-semibold underline hover:text-indigo-800">{t('takeOver')}</button>
                                        {t('replyManually')}
                                    </p>
                                </div>
                            ) : (
                                <>
                                    <div className="relative flex items-end gap-2 bg-white border border-slate-200 rounded-xl p-2 shadow-sm focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
                                        <input
                                            type="file"
                                            ref={fileInputRef}
                                            className="hidden"
                                            accept="image/*,video/*"
                                            onChange={handleFileUpload}
                                        />
                                        <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-slate-600 rounded-lg shrink-0" onClick={() => fileInputRef.current?.click()}>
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
                                            <Popover>
                                                <PopoverTrigger asChild>
                                                    <Button size="icon" variant="ghost" className="h-9 w-9 text-slate-400 hover:text-yellow-500 rounded-lg">
                                                        <Smile className="h-5 w-5" />
                                                    </Button>
                                                </PopoverTrigger>
                                                <PopoverContent className="w-auto p-0 border-none shadow-none bg-transparent" side="top" align="end">
                                                    <EmojiPicker onEmojiClick={(emojiData) => setNewMessage(prev => prev + emojiData.emoji)} />
                                                </PopoverContent>
                                            </Popover>
                                            <Button onClick={handleSendMessage} size="icon" className="h-9 w-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-md transition-all hover:scale-105 active:scale-95">
                                                <Send className="h-4 w-4 ml-0.5" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="text-center mt-2">
                                        <span className="text-[10px] text-slate-400">{t.rich('pressEnter', { kbd: (chunks) => <kbd className="font-sans font-semibold">{chunks}</kbd> })}</span>
                                    </div>
                                </>
                            )}
                        </div>

                    </div>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-slate-50/30">
                        <div className="h-24 w-24 bg-slate-100 rounded-full flex items-center justify-center mb-6 animate-pulse">
                            <MessageCircle className="h-10 w-10 text-slate-300" />
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2">{t('selectLead')}</h3>
                        <p className="text-slate-500 max-w-sm mx-auto">
                            {t('connectSources')}
                        </p>
                    </div>
                )}
            </div>
        </div>
    )
}
