"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Facebook, Instagram, Video, MessageCircle, Check, ExternalLink } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

interface Channel {
    id: string;
    name: string;
    platform: "facebook" | "instagram" | "whatsapp" | "tiktok";
    connected: boolean;
    description: string;
}

export default function ChannelsPage() {
    const [channels, setChannels] = useState<Channel[]>([
        {
            id: "1",
            name: "Facebook Page",
            platform: "facebook",
            connected: true,
            description: "Connect your Facebook Page to receive messages and comments."
        },
        {
            id: "2",
            name: "Instagram Business",
            platform: "instagram",
            connected: false,
            description: "Connect your Instagram Business account for DMs and story replies."
        },
        {
            id: "3",
            name: "WhatsApp Business",
            platform: "whatsapp",
            connected: false,
            description: "Connect your WhatsApp Business API number."
        },
        {
            id: "4",
            name: "TikTok Shop",
            platform: "tiktok",
            connected: false,
            description: "Connect your TikTok Shop for order messages."
        }
    ])

    const handleConnect = (id: string) => {
        // Here we would implement the OAuth flow
        // For example: Facebook Login SDK popup

        // Mock connection toggle
        setChannels(channels.map(c =>
            c.id === id ? { ...c, connected: !c.connected } : c
        ))
    }

    const getIcon = (platform: string) => {
        switch (platform) {
            case "facebook": return <Facebook className="h-6 w-6 text-blue-600" />
            case "instagram": return <Instagram className="h-6 w-6 text-pink-500" />
            case "whatsapp": return <MessageCircle className="h-6 w-6 text-green-500" />
            case "tiktok": return <Video className="h-6 w-6 text-black dark:text-white" />
            default: return <MessageCircle className="h-6 w-6" />
        }
    }

    return (
        <div className="space-y-6">
            <div className="space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Channels</h2>
                <p className="text-muted-foreground">
                    Connect your communication channels to the Unified Inbox.
                </p>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                {channels.map((channel) => (
                    <Card key={channel.id} className="relative overflow-hidden">
                        {channel.connected && (
                            <div className="absolute top-0 right-0 p-4">
                                <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                                    <Check className="h-3 w-3 mr-1" /> Connected
                                </Badge>
                            </div>
                        )}
                        <CardHeader className="flex flex-row items-center gap-4 pb-2">
                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg">
                                {getIcon(channel.platform)}
                            </div>
                            <div>
                                <CardTitle className="text-lg">{channel.name}</CardTitle>
                                <CardDescription className="capitalize">{channel.platform}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                {channel.description}
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button
                                variant={channel.connected ? "outline" : "default"}
                                className="w-full"
                                onClick={() => handleConnect(channel.id)}
                            >
                                {channel.connected ? (
                                    "Disconnect"
                                ) : (
                                    <>
                                        Connect {channel.name}
                                        <ExternalLink className="ml-2 h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            <Card className="bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900">
                <CardHeader>
                    <CardTitle className="text-blue-800 dark:text-blue-300">Meta Business Verification</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                        To use the WhatsApp Business API and Instagram Messaging, your Meta Business Manager must be verified.
                        Please ensure you have completed the verification process in your <a href="#" className="underline font-medium">Meta Business Suite</a>.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
