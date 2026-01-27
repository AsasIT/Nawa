"use client"

import { useState, useEffect } from "react"
import { authApi } from "@/lib/auth"
import { useTranslations } from "next-intl"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"

export default function SecuritySettingsPage() {
    const t = useTranslations('Settings.security');
    const [isLoading, setIsLoading] = useState(false);
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [is2FAEnabled, setIs2FAEnabled] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    useEffect(() => {
        loadStrategies();
    }, []);

    const loadStrategies = async () => {
        try {
            const user = await authApi.getMe();
            if (user.two_factor_enabled) setIs2FAEnabled(true);
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdatePassword = async () => {
        if (!passwords.current || !passwords.new || !passwords.confirm) return;

        setError("");
        setSuccess("");

        if (passwords.new !== passwords.confirm) {
            setError(t('passwordMismatch'));
            return;
        }

        setIsLoading(true);

        try {
            await authApi.changePassword({
                current_password: passwords.current,
                new_password: passwords.new
            });
            setPasswords({ current: '', new: '', confirm: '' });
            setSuccess(t('passwordUpdated'));
        } catch (error: any) {
            // console.error('Failed to update password', error); // Suppressed to avoid console noise
            let msg = error.message;
            if (msg === "Incorrect current password") {
                msg = t('incorrectPassword');
            } else {
                // Fallback or use generic message depending on preference. 
                // If the backend sent a detail, use it, otherwise generic.
                msg = msg || t('passwordUpdateFailed');
            }
            setError(msg);
        } finally {
            setIsLoading(false);
        }
    };

    const handleToggle2FA = async (checked: boolean) => {
        try {
            await authApi.toggle2FA(checked);
            setIs2FAEnabled(checked);
        } catch (error) {
            console.error('Failed to toggle 2FA', error);
        }
    };

    return (
        <div className="max-w-2xl space-y-8">
            <div>
                <h3 className="text-xl font-medium">{t('title')}</h3>
                <p className="text-sm text-slate-500">{t('description')}</p>
            </div>

            <div className="space-y-6">
                <div className="space-y-4 border-b border-slate-100 pb-6">
                    <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">{t('password')}</h4>
                        <Button variant="link" className="text-sm text-blue-600 h-auto p-0" onClick={() => { /* TODO: Implement forgot password flow */ }}>
                            {t('forgotPassword')}
                        </Button>
                    </div>

                    <div className="grid gap-3">
                        <div className="grid gap-2">
                            <Label htmlFor="current">{t('currentPassword')}</Label>
                            <Input
                                id="current"
                                type="password"
                                value={passwords.current}
                                onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="new">{t('newPassword')}</Label>
                            <Input
                                id="new"
                                type="password"
                                value={passwords.new}
                                onChange={(e) => setPasswords({ ...passwords, new: e.target.value })}
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="confirm">{t('confirmPassword')}</Label>
                            <Input
                                id="confirm"
                                type="password"
                                value={passwords.confirm}
                                onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                            />
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-500">{error}</p>}
                    {success && <p className="text-sm text-green-500">{success}</p>}
                    <Button
                        className="bg-blue-600 hover:bg-blue-700"
                        onClick={handleUpdatePassword}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Updating...' : t('updatePassword')}
                    </Button>
                </div>

                <div className="space-y-4">
                    <h4 className="font-medium text-sm">{t('twoFactor')}</h4>
                    <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                            <Label className="text-base">{t('enable2FA')}</Label>
                            <p className="text-sm text-slate-500">{t('enable2FADesc')}</p>
                        </div>
                        <Switch
                            checked={is2FAEnabled}
                            onCheckedChange={handleToggle2FA}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
