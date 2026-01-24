"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Facebook, Instagram, Video, MessageCircle, Check, ExternalLink } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslations } from "next-intl"

interface Channel {
    id: string;
    nameKey: string;
    platform: "facebook" | "instagram" | "whatsapp" | "tiktok";
    connected: boolean;
    descriptionKey: string;
}

export default function ChannelsPage() {
    const t = useTranslations('Channels');
    const [channels, setChannels] = useState<Channel[]>([
        {
            id: "1",
            nameKey: "facebook.name",
            platform: "facebook",
            connected: true,
            descriptionKey: "facebook.description"
        },
        {
            id: "2",
            nameKey: "instagram.name",
            platform: "instagram",
            connected: false,
            descriptionKey: "instagram.description"
        },
        {
            id: "3",
            nameKey: "whatsapp.name",
            platform: "whatsapp",
            connected: false,
            descriptionKey: "whatsapp.description"
        },
        {
            id: "4",
            nameKey: "tiktok.name",
            platform: "tiktok",
            connected: false,
            descriptionKey: "tiktok.description"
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
                <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
                <p className="text-muted-foreground">
                    {t('subtitle')}
                </p>
            </div>

            <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                {channels.map((channel) => (
                    <Card key={channel.id} className="relative overflow-hidden">
                        {channel.connected && (
                            <div className="absolute top-0 right-0 rtl:right-auto rtl:left-0 p-4">
                                <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400">
                                    <Check className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" /> {t('connected')}
                                </Badge>
                            </div>
                        )}
                        <CardHeader className="flex flex-row items-center gap-4 pb-2">
                            <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg">
                                {getIcon(channel.platform)}
                            </div>
                            <div>
                                <CardTitle className="text-lg">{t(`platforms.${channel.nameKey}` as any)}</CardTitle>
                                <CardDescription className="capitalize">{channel.platform}</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">
                                {t(`platforms.${channel.descriptionKey}` as any)}
                            </p>
                        </CardContent>
                        <CardFooter>
                            <Button
                                variant={channel.connected ? "outline" : "default"}
                                className="w-full"
                                onClick={() => handleConnect(channel.id)}
                            >
                                {channel.connected ? (
                                    t('disconnect')
                                ) : (
                                    <>
                                        {t('connect')} {t(`platforms.${channel.nameKey}` as any)}
                                        <ExternalLink className="ml-2 h-4 w-4 rtl:ml-0 rtl:mr-2" />
                                    </>
                                )}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>

            <Card className="bg-blue-50 dark:bg-blue-900/10 border-blue-200 dark:border-blue-900">
                <CardHeader>
                    <CardTitle className="text-blue-800 dark:text-blue-300">{t('metaCard.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-blue-700 dark:text-blue-400">
                        {t('metaCard.description')} <a href="#" className="underline font-medium">{t('metaCard.link')}</a>.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
