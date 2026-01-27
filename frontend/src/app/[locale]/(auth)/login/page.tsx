"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { setToken, API_URL } from "@/lib/auth";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/layout/language-switcher";

export default function LoginPage() {
    const t = useTranslations('Auth');
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // Form data for OAuth2 password request
            const body = new FormData();
            body.append("username", formData.email);
            body.append("password", formData.password);

            const res = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                body: body,
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || "Login failed");
            }

            const data = await res.json();
            setToken(data.access_token);
            router.push("/dashboard");
        } catch (err: any) {
            // Translate specific error messages
            const errorMessage = err.message || "general";

            if (errorMessage === "Email not found") {
                setError(t('errors.emailNotFound'));
            } else if (errorMessage === "Incorrect password") {
                setError(t('errors.incorrectPassword'));
            } else if (errorMessage === "Incorrect email or password") {
                // Fallback for old behavior or other cases
                setError(t('errors.general'));
            } else {
                setError(t('errors.general'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen relative p-4">
            <div className="absolute top-4 right-4 rtl:left-4 rtl:right-auto">
                <LanguageSwitcher />
            </div>
            <Card className="w-full max-w-sm">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl text-center">{t('title')}</CardTitle>
                    <CardDescription className="text-center">
                        {t('subtitle')}
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email">{t('emailLabel')}</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder={t('emailPlaceholder')}
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">{t('passwordLabel')}</Label>
                            <Input
                                id="password"
                                type="password"
                                required
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                        {error && <p className="text-sm text-red-500 text-center">{error}</p>}
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? t('loggingIn') : t('loginButton')}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="flex justify-center">
                    <p className="text-sm text-gray-500">
                        {t('footerText')}{" "}
                        <Link href="/register" className="text-primary hover:underline">
                            {t('registerLink')}
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    );
}
