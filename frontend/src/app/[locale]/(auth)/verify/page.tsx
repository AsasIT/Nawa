"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { EliteLayout } from "@/components/auth/elite-layout";
import { EliteInput } from "@/components/ui/elite-input";
import { CheckCircle2, KeyRound, Loader2, ArrowRight } from "lucide-react";
import { API_URL, setToken } from "@/lib/auth";

export default function VerifyPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [email, setEmail] = useState("");
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        const emailParam = searchParams.get("email");
        if (emailParam) {
            setEmail(emailParam);
        }
    }, [searchParams]);

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const res = await fetch(`${API_URL}/auth/verify-email`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, code }),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.detail || "Verification failed");
            }

            setSuccess(true);

            // Attempt Auto-Login
            try {
                const tempPassword = sessionStorage.getItem('temp_password');

                if (tempPassword) {
                    const loginRes = await fetch(`${API_URL}/auth/login`, {
                        method: "POST",
                        headers: { "Content-Type": "application/x-www-form-urlencoded" },
                        body: new URLSearchParams({
                            username: email,
                            password: tempPassword,
                        }),
                    });

                    if (loginRes.ok) {
                        const loginData = await loginRes.json();
                        setToken(loginData.access_token);
                        sessionStorage.removeItem('temp_password');

                        setTimeout(() => {
                            router.push("/en/dashboard");
                        }, 2000);
                        return;
                    }
                }
            } catch (loginErr) {
                console.error("Auto-login failed", loginErr);
            }

            setTimeout(() => {
                router.push("/en/login");
            }, 2000);

        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <EliteLayout title="Verified" subtitle="Redirecting to Command Center...">
                <div className="flex flex-col items-center justify-center py-10 animate-in zoom-in duration-500">
                    <CheckCircle2 className="h-20 w-20 text-green-500 mb-6 drop-shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
                    <h2 className="text-2xl font-bold text-white mb-2">Access Granted</h2>
                    <p className="text-gray-400">Initializing session...</p>
                </div>
            </EliteLayout>
        );
    }

    return (
        <EliteLayout title="Security Check" subtitle="Enter the 6-digit code sent to your email">
            <form onSubmit={handleVerify} className="space-y-6" suppressHydrationWarning>

                <EliteInput
                    label="Email Address"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    readOnly={!!searchParams.get("email")}
                    className={searchParams.get("email") ? "text-gray-400 bg-white/5 cursor-not-allowed" : ""}
                    suppressHydrationWarning
                />

                <EliteInput
                    label="Verification Code (OTP)"
                    icon={KeyRound}
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    required
                    maxLength={6}
                    placeholder="• • • • • •"
                    className="text-center text-2xl tracking-[1em] font-mono h-14"
                    autoFocus
                    suppressHydrationWarning
                />

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center animate-in slide-in-from-bottom-2">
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
                            Verify Identity <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </span>
                    )}
                </Button>
            </form>
        </EliteLayout>
    );
}
