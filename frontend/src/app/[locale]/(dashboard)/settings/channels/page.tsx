"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Facebook, Instagram, Video, MessageCircle, Check, ExternalLink } from "lucide-react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslations } from "next-intl"
import { apiFetch } from "@/lib/auth"
import { useSearchParams } from "next/navigation"
import { cn } from "@/lib/utils"

interface Channel {
    id: string;
    name: string;
    platform: "facebook" | "instagram" | "whatsapp" | "tiktok";
    connected: boolean;
    description: string;
}

export default function ChannelsPage() {
    const t = useTranslations('Channels');
    const searchParams = useSearchParams();
    const [loading, setLoading] = useState(true);
    const [channels, setChannels] = useState<Channel[]>([])
    const [organizationId, setOrganizationId] = useState<string | null>(null)
    const [successMessage, setSuccessMessage] = useState<string | null>(null)

    // Load actual connection status
    useEffect(() => {
        const fetchChannels = async () => {
            try {
                setLoading(true);
                const data = await apiFetch("/dashboard/channels");
                if (data && data.channels) {
                    setChannels(data.channels);
                    setOrganizationId(data.organization_id);
                }
            } catch (error) {
                console.error("Failed to load channels", error);
            } finally {
                setLoading(false);
            }
        };
        fetchChannels();
    }, []);

    useEffect(() => {
        const success = searchParams.get("success");
        const username = searchParams.get("username");
        if (success === "instagram") {
            setSuccessMessage(`Successfully connected as @${username}`);
        }
    }, [searchParams]);

    const handleConnect = (channel: Channel) => {
        if (channel.connected) {
            handleDisconnect(channel.platform);
            return;
        }

        if (channel.platform === "instagram") {
            // Updated Instagram OAuth URL per user request
            // Added &state to ensure token is saved to the correct organization
            const oauthUrl = `https://www.instagram.com/oauth/authorize?force_reauth=true&client_id=4412572108988493&redirect_uri=https://api.nawaiq.com/auth/instagram/callback&response_type=code&scope=instagram_business_basic,instagram_business_manage_messages,instagram_business_manage_comments,instagram_business_content_publish,instagram_business_manage_insights&state=${organizationId || ""}`;
            window.location.href = oauthUrl;
        } else {
            console.log(`Connecting to ${channel.platform}... (Mock)`);
        }
    }

    const handleDisconnect = async (platform: string) => {
        if (!confirm(`Are you sure you want to disconnect ${platform}?`)) return;

        try {
            await apiFetch(`/dashboard/channels/${platform}`, { method: "DELETE" });
            setChannels(prev => prev.map(c => c.platform === platform ? { ...c, connected: false } : c));
            setSuccessMessage(`${platform} disconnected successfully.`);
        } catch (error) {
            console.error("Failed to disconnect", error);
            alert("Failed to disconnect channel.");
        }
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

            {successMessage && (
                <div className="bg-green-50 border border-green-200 text-green-800 p-4 rounded-xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                    <Check className="h-5 w-5" />
                    <span className="font-medium">{successMessage}</span>
                    <button onClick={() => setSuccessMessage(null)} className="ml-auto text-green-500 hover:text-green-700">×</button>
                </div>
            )}

            {loading ? (
                <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                    {[1, 2, 3, 4].map(i => (
                        <Card key={i} className="h-[200px] animate-pulse bg-slate-50 border-slate-100" />
                    ))}
                </div>
            ) : (
                <div className="grid gap-6 grid-cols-1 md:grid-cols-2">
                    {channels.map((channel) => (
                        <Card key={channel.id} className="relative overflow-hidden transition-all hover:shadow-md">
                            {channel.connected && (
                                <div className="absolute top-0 right-0 rtl:right-auto rtl:left-0 p-4">
                                    <Badge variant="default" className="bg-green-100 text-green-800 hover:bg-green-100 dark:bg-green-900/30 dark:text-green-400 border-none">
                                        <Check className="h-3 w-3 mr-1 rtl:ml-1 rtl:mr-0" /> {t('connected')}
                                    </Badge>
                                </div>
                            )}
                            <CardHeader className="flex flex-row items-center gap-4 pb-2">
                                <div className="bg-slate-50 dark:bg-slate-800 p-3 rounded-xl border border-slate-100">
                                    {getIcon(channel.platform)}
                                </div>
                                <div>
                                    <CardTitle className="text-lg">{channel.name}</CardTitle>
                                    <CardDescription className="capitalize font-medium text-slate-400">{channel.platform}</CardDescription>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-slate-500 leading-relaxed">
                                    {channel.description}
                                </p>
                            </CardContent>
                            <CardFooter>
                                <Button
                                    variant={channel.connected ? "outline" : "default"}
                                    className={cn(
                                        "w-full rounded-xl transition-all",
                                        channel.connected ? "border-slate-200 text-slate-600" : "bg-blue-600 hover:bg-blue-700 shadow-sm"
                                    )}
                                    onClick={() => handleConnect(channel)}
                                >
                                    {channel.connected ? (
                                        "Disconnect Channel"
                                    ) : (
                                        <>
                                            {t('connect')} {channel.platform === 'instagram' ? 'Instagram' : channel.name}
                                            <ExternalLink className="ml-2 h-4 w-4 rtl:ml-0 rtl:mr-2" />
                                        </>
                                    )}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}

            <Card className="bg-blue-50/50 dark:bg-blue-900/10 border-blue-100 dark:border-blue-900 rounded-2xl">
                <CardHeader>
                    <CardTitle className="text-blue-800 dark:text-blue-300 text-base">{t('metaCard.title')}</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-blue-700/80 dark:text-blue-400">
                        {t('metaCard.description')} <a href="#" className="underline font-semibold text-blue-800">{t('metaCard.link')}</a>.
                    </p>
                </CardContent>
            </Card>
        </div>
    )
}
