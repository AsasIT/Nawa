"use client";

import { useState } from "react";
import { useRouter } from "@/i18n/routing";
import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { setToken, API_URL } from "@/lib/auth";
import { useTranslations } from "next-intl";
import { EliteLayout } from "@/components/auth/elite-layout";
import { EliteInput } from "@/components/ui/elite-input";
import { Mail, Lock, ArrowRight, Loader2 } from "lucide-react";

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
            const errorMessage = err.message || "general";
            if (errorMessage === "Email not found") {
                setError(t('errors.emailNotFound'));
            } else if (errorMessage === "Incorrect password") {
                setError(t('errors.incorrectPassword'));
            } else if (errorMessage === "Email not verified. Please verify your email first.") {
                setError("Please verify your email first.");
            } else {
                setError(t('errors.general'));
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <EliteLayout
            title={t('title')}
            subtitle={t('subtitle')}
        >
            <form onSubmit={handleSubmit} className="space-y-6" suppressHydrationWarning>

                <EliteInput
                    label={t('emailLabel')}
                    icon={Mail}
                    type="email"
                    placeholder="name@nawa.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    suppressHydrationWarning
                />

                <EliteInput
                    label={t('passwordLabel')}
                    icon={Lock}
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    suppressHydrationWarning
                />

                <div className="flex justify-end">
                    <Link href="/forgot-password" className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
                        Forgot Password?
                    </Link>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
                        {error}
                    </div>
                )}

                <Button
                    type="submit"
                    className="w-full h-11 bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20 transition-all duration-300 group"
                    disabled={loading}
                >
                    {loading ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                        <span className="flex items-center justify-center gap-2">
                            {t('loginButton')}
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                    )}
                </Button>

                <div className="text-center mt-6">
                    <p className="text-gray-500 text-sm">
                        {t('footerText')}{" "}
                        <Link href="/register" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                            {t('registerLink')}
                        </Link>
                    </p>
                </div>
            </form>
        </EliteLayout>
    );
}
