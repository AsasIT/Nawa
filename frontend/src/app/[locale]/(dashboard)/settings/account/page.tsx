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
    const [isSaving, setIsSaving] = useState(false);
    const [isLoading, setIsLoading] = useState(true); // Track initial load
    const [user, setUser] = useState<any>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        loadUser();
    }, []);

    const loadUser = async () => {
        setIsLoading(true);
        setError("");
        try {
            const data = await authApi.getMe();
            setUser(data);
        } catch (error) {
            console.error('Failed to load user', error);
            setError("Failed to load user profile. Please try refreshing.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSave = async () => {
        if (!user) return;
        setIsSaving(true);
        try {
            await authApi.updateMe({ full_name: user.full_name });
        } catch (error) {
            console.error('Failed to update profile', error);
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            try {
                // Ensure authApi has uploadAvatar method
                const updatedUser = await authApi.uploadAvatar(file);
                setUser(updatedUser);
            } catch (error) {
                console.error('Failed to upload avatar', error);
                // Optionally set error state here
            }
        }
    };

    if (isLoading) return <div className="p-4">Loading...</div>;
    // Show error state with retry button if user load failed
    if (error) return (
        <div className="p-4 text-red-500 flex items-center gap-2">
            {error}
            <Button onClick={loadUser} variant="outline" size="sm">Retry</Button>
        </div>
    );
    // If no loading, no error, but no user, something is weird
    if (!user) return <div className="p-4">User not found</div>;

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
                    <Button
                        variant="outline"
                        onClick={() => document.getElementById('avatar-upload')?.click()}
                    >
                        {t('changeAvatar')}
                    </Button>
                    <input
                        id="avatar-upload"
                        type="file"
                        className="hidden"
                        accept="image/*"
                        onChange={handleAvatarChange}
                    />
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
                    disabled={isSaving}
                >
                    {isSaving ? 'Saving...' : t('save')}
                </Button>
            </div>
        </div>
    )
}
