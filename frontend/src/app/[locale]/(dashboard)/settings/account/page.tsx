"use client"

import { useState, useEffect } from "react"
import { authApi } from "@/lib/auth"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function AccountSettingsPage() {
    const t = useTranslations('Settings.account');
    const [isLoading, setIsLoading] = useState(false);
    const [user, setUser] = useState<any>(null);

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        try {
            const data = await authApi.getMe();
            setUser(data);
        } catch (error) {
            console.error('Failed to load user', error);
        }
    };

    const handleSave = async () => {
        if (!user) return;
        setIsLoading(true);
        try {
            await authApi.updateMe({ full_name: user.full_name });
        } catch (error) {
            console.error('Failed to update profile', error);
        } finally {
            setIsLoading(false);
        }
    };

    if (!user) return <div className="p-4">Loading...</div>;

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h3 className="text-xl font-medium">{t('title')}</h3>
                <p className="text-sm text-slate-500">{t('description')}</p>
            </div>

            <div className="space-y-6">
                <div className="flex items-center gap-4">
                    <Avatar className="h-20 w-20">
                        <AvatarImage src={user.avatar_url || "/placeholder-user.jpg"} />
                        <AvatarFallback>{user.full_name?.[0]?.toUpperCase() || 'U'}</AvatarFallback>
                    </Avatar>
                    <Button variant="outline">{t('changeAvatar')}</Button>
                </div>

                <div className="grid gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">{t('name')}</Label>
                        <Input
                            id="name"
                            value={user.full_name || ''}
                            onChange={(e) => setUser({ ...user, full_name: e.target.value })}
                        />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">{t('email')}</Label>
                        <Input id="email" value={user.email} disabled />
                    </div>
                </div>

                <Button
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={handleSave}
                    disabled={isLoading}
                >
                    {isLoading ? 'Saving...' : t('save')}
                </Button>
            </div>
        </div>
    )
}
