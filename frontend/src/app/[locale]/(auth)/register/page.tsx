"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { API_URL, setToken } from "@/lib/auth";

export default function RegisterPage() {
    const router = useRouter();
    const t = useTranslations('Auth');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            // 1. Register
            const registerRes = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    email: formData.email,
                    password: formData.password,
                    full_name: formData.name,
                }),
            });

            if (!registerRes.ok) {
                const data = await registerRes.json();
                throw new Error(data.detail || t('register.failed'));
            }

            // 2. Login immediately to get token
            const loginBody = new FormData();
            loginBody.append("username", formData.email);
            loginBody.append("password", formData.password);

            const loginRes = await fetch(`${API_URL}/auth/login`, {
                method: "POST",
                body: loginBody,
            });

            if (!loginRes.ok) {
                // Should not happen if registration succeeded, but handle anyway
                router.push("/login?message=registered");
                return;
            }

            const loginData = await loginRes.json();
            setToken(loginData.access_token);
            router.push("/dashboard");

        } catch (err) {
            setError(err instanceof Error ? err.message : t('register.failed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <Card>
            <CardHeader className="space-y-1">
                <CardTitle className="text-2xl text-center">{t('register.title')}</CardTitle>
                <CardDescription className="text-center">
                    {t('register.subtitle')}
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">{t('register.nameLabel')}</Label>
                        <Input
                            id="name"
                            type="text"
                            placeholder={t('register.namePlaceholder')}
                            required
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        />
                    </div>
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
                        {loading ? t('register.submitting') : t('register.submit')}
                    </Button>
                </form>
            </CardContent>
            <CardFooter className="flex justify-center">
                <p className="text-sm text-gray-500">
                    {t('register.footerText')}{" "}
                    <Link href="/login" className="text-primary hover:underline">
                        {t('register.loginLink')}
                    </Link>
                </p>
            </CardFooter>
        </Card>
    );
}
