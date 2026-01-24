"use client"

import { useState, useEffect } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Send, Phone, Video, MessageCircle, Facebook, Instagram } from "lucide-react"
import { cn } from "@/lib/utils"
import { useTranslations } from "next-intl"

// Types matching backend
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
    customer_avatar?: string;
    last_message?: string;
    last_message_at: string;
    unread_count: number;
    messages: Message[];
}

export default function ChatPage() {
    const t = useTranslations('Chat');
    const [conversations, setConversations] = useState<Conversation[]>([])
    const [selectedChatId, setSelectedChatId] = useState<string | null>(null)
    const [newMessage, setNewMessage] = useState("")
    const [loading, setLoading] = useState(true)

    // Load conversations from backend
    useEffect(() => {
        fetch("http://localhost:8000/chat/conversations")
            .then(res => res.json())
            .then(data => {
                setConversations(data)
                if (data.length > 0) setSelectedChatId(data[0]._id)
                setLoading(false)
            })
            .catch(err => {
                console.error("Failed to load chats", err)
                setLoading(false)
            })
    }, [])

    const selectedConversation = conversations.find(c => c._id === selectedChatId)

    const handleSendMessage = () => {
        if (!newMessage.trim() || !selectedChatId) return

        // Ideally send to backend here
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

        setConversations(updatedConversations)
        setNewMessage("")
    }

    const PlatformIcon = ({ platform }: { platform: string }) => {
        switch (platform) {
            case "whatsapp": return <MessageCircle className="h-4 w-4 text-green-500" />
            case "instagram": return <Instagram className="h-4 w-4 text-pink-500" />
            case "facebook": return <Facebook className="h-4 w-4 text-blue-600" />
            case "tiktok": return <Video className="h-4 w-4 text-black dark:text-white" />
            default: return <MessageCircle className="h-4 w-4" />
        }
    }

    return (
        <div className="flex h-[calc(100vh-100px)] border rounded-lg overflow-hidden bg-white dark:bg-slate-950">
            {/* Sidebar List */}
            <div className="w-80 border-r flex flex-col">
                <div className="p-4 border-b">
                    <h2 className="text-xl font-bold">{t('title')}</h2>
                    <Input placeholder={t('search')} className="mt-2" />
                </div>
                <div className="flex-1 overflow-y-auto">
                    {loading ? (
                        <div className="p-4 text-center text-muted-foreground">{t('loading')}</div>
                    ) : (
                        conversations.map(chat => (
                            <div
                                key={chat._id}
                                onClick={() => setSelectedChatId(chat._id)}
                                className={cn(
                                    "p-4 border-b cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors",
                                    selectedChatId === chat._id ? "bg-slate-100 dark:bg-slate-800" : ""
                                )}
                            >
                                <div className="flex items-start justify-between mb-1">
                                    <h3 className="font-semibold truncate">{chat.customer_name}</h3>
                                    <PlatformIcon platform={chat.platform} />
                                </div>
                                <p className="text-sm text-muted-foreground truncate">{chat.last_message}</p>
                                <span className="text-xs text-muted-foreground mt-1 block">
                                    {new Date(chat.last_message_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col">
                {selectedConversation ? (
                    <>
                        <div className="p-4 border-b flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <Avatar>
                                    <AvatarFallback>{selectedConversation.customer_name[0]}</AvatarFallback>
                                </Avatar>
                                <div>
                                    <h3 className="font-bold flex items-center gap-2">
                                        {selectedConversation.customer_name}
                                        <Badge variant="outline" className="capitalize text-xs font-normal">
                                            {selectedConversation.platform}
                                        </Badge>
                                    </h3>
                                    <p className="text-xs text-muted-foreground">
                                        ID: {selectedConversation.external_id}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 dark:bg-slate-900">
                            {selectedConversation.messages.map((msg, idx) => (
                                <div
                                    key={idx}
                                    className={cn(
                                        "flex w-full",
                                        msg.sender === "agent" ? "justify-end" : "justify-start"
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "max-w-[70%] p-3 rounded-lg text-sm shadow-sm",
                                            msg.sender === "agent"
                                                ? "bg-blue-600 text-white rounded-br-none"
                                                : "bg-white dark:bg-slate-800 text-foreground rounded-bl-none border"
                                        )}
                                    >
                                        <p>{msg.content}</p>
                                        <span className={cn(
                                            "text-[10px] block mt-1 opacity-70",
                                            msg.sender === "agent" ? "text-blue-100" : "text-muted-foreground"
                                        )}>
                                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="p-4 border-t bg-white dark:bg-slate-950">
                            <div className="flex space-x-2">
                                <Input
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder={t('typeReply')}
                                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                                />
                                <Button onClick={handleSendMessage}>
                                    <Send className="h-4 w-4 rtl:rotate-180" />
                                </Button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-muted-foreground">
                        {t('select')}
                    </div>
                )}
            </div>
        </div>
    )
}
