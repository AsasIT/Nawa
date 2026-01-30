"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { API_URL, setToken } from "@/lib/auth";
import { EliteLayout } from "@/components/auth/elite-layout";
import { EliteInput } from "@/components/ui/elite-input";
import { User, Mail, Lock, Building2, MapPin, ArrowRight, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
import dynamic from "next/dynamic";

// Dynamic import for Map to avoid SSR issues
const LocationPicker = dynamic(
    () => import("@/components/suppliers/location-picker").then((mod) => mod.LocationPicker),
    { ssr: false, loading: () => <div className="h-48 w-full bg-white/5 animate-pulse rounded-lg" /> }
);

export default function RegisterPage() {
    const router = useRouter();
    const t = useTranslations('Auth');
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [contactMethod, setContactMethod] = useState<'email' | 'phone'>('email');

    const [formData, setFormData] = useState({
        // Step 1
        name: "",
        email: "",
        password: "",
        password_confirm: "",
        phone_number: "",
        // Step 2
        organization_name: "",
        organization_category: "",
    });

    const [availability, setAvailability] = useState<{ email?: boolean; phone?: boolean } | null>(null);

    // Debounce check
    useEffect(() => {
        const timer = setTimeout(async () => {
            if (contactMethod === 'email' && formData.email.length > 3) {
                try {
                    const res = await fetch(`${API_URL}/auth/check-availability?email=${encodeURIComponent(formData.email)}`);
                    const data = await res.json();
                    setAvailability(prev => ({ ...prev, email: data.is_taken }));
                } catch (e) { console.error(e); }
            } else if (contactMethod === 'phone' && formData.phone_number.length > 5) {
                try {
                    const res = await fetch(`${API_URL}/auth/check-availability?phone_number=${encodeURIComponent(formData.phone_number)}`);
                    const data = await res.json();
                    setAvailability(prev => ({ ...prev, phone: data.is_taken }));
                } catch (e) { console.error(e); }
            } else {
                setAvailability(null);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [formData.email, formData.phone_number, contactMethod]);

    // Extensive Business Category List
    const categories = [
        "General Trading", "Electronics", "FMCG", "Construction",
        "Services", "Logistics", "Healthcare", "Manufacturing",
        "Real Estate", "Automotive", "Textiles", "Technology",
        "Food & Beverage", "Retail", "Other"
    ];

    const handleNext = (e: React.FormEvent) => {
        e.preventDefault();

        // Block if email/phone is taken
        if (contactMethod === 'email' && availability?.email) {
            setError("Email is already taken");
            return;
        }
        if (contactMethod === 'phone' && availability?.phone) {
            setError("Phone number is already taken");
            return;
        }

        setStep(prev => prev + 1);
    };

    const handleBack = () => {
        setStep(prev => prev - 1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const body = {
                // Profile
                full_name: formData.name,
                password: formData.password,
                password_confirm: formData.password_confirm,
                // Send only the selected contact method
                email: contactMethod === 'email' ? formData.email : undefined,
                phone_number: contactMethod === 'phone' ? formData.phone_number : undefined,

                // Business
                organization_name: formData.organization_name,
                organization_category: formData.organization_category,
                // Warehouse (Optional/Default in backend)
            };

            const res = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const data = await res.json();
                throw new Error(data.detail || t('register.failed'));
            }

            // Redirect to Verify Page
            if (typeof window !== 'undefined') {
                sessionStorage.setItem('temp_password', formData.password);
            }
            router.push(`/verify?email=${encodeURIComponent(formData.email)}`);

        } catch (err: any) {
            setError(err.message || t('register.failed'));
            setLoading(false);
        }
    };

    const steps = [
        { number: 1, title: "Profile", icon: User },
        { number: 2, title: "Business DNA", icon: Building2 },
    ];

    return (
        <EliteLayout
            title={step === 1 ? "Create Account" : "Business DNA"}
            subtitle={`Step ${step} of 2: ${steps[step - 1].title}`}
        >
            {/* Progress Indicators */}
            <div className="flex justify-center gap-2 mb-8">
                {steps.map((s) => (
                    <div
                        key={s.number}
                        className={`h-1.5 rounded-full transition-all duration-300 ${s.number === step ? "w-8 bg-blue-500" :
                            s.number < step ? "w-8 bg-blue-900" : "w-2 bg-white/10"
                            }`}
                    />
                ))}
            </div>

            <form onSubmit={step === 2 ? handleSubmit : handleNext} className="space-y-6" suppressHydrationWarning>

                {/* Step 1: Personal Profile */}
                {step === 1 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <EliteInput
                            label={t('register.nameLabel')}
                            icon={User}
                            placeholder="Full Name"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            autoFocus
                            suppressHydrationWarning
                        />

                        {/* Contact Method Selection */}
                        <div className="flex p-1 bg-white/5 rounded-lg border border-white/10">
                            <button
                                type="button"
                                onClick={() => setContactMethod('email')}
                                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${contactMethod === 'email'
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                Email Address
                            </button>
                            <button
                                type="button"
                                onClick={() => setContactMethod('phone')}
                                className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${contactMethod === 'phone'
                                    ? "bg-blue-600 text-white shadow-lg shadow-blue-900/20"
                                    : "text-gray-400 hover:text-white"
                                    }`}
                            >
                                Phone Number
                            </button>
                        </div>

                        {contactMethod === 'email' ? (
                            <div className="relative">
                                <EliteInput
                                    label={t('emailLabel')}
                                    icon={Mail}
                                    type="email"
                                    placeholder="name@company.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    suppressHydrationWarning
                                    className={`transition-colors duration-300 ${availability?.email === false ? 'border-green-500/50 focus:border-green-500' :
                                        availability?.email === true ? 'border-red-500/50 focus:border-red-500' : ''
                                        }`}
                                />
                                {availability?.email === true && (
                                    <p className="text-red-400 text-xs mt-1 absolute right-0 top-0">Email already taken</p>
                                )}
                            </div>
                        ) : (
                            <div className="relative">
                                <EliteInput
                                    label="Phone Number"
                                    icon={User}
                                    placeholder="+966 5..."
                                    value={formData.phone_number}
                                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                    required
                                    suppressHydrationWarning
                                    className={`transition-colors duration-300 ${availability?.phone === false ? 'border-green-500/50 focus:border-green-500' :
                                        availability?.phone === true ? 'border-red-500/50 focus:border-red-500' : ''
                                        }`}
                                />
                                {availability?.phone === true && (
                                    <p className="text-red-400 text-xs mt-1 absolute right-0 top-0">Phone already taken</p>
                                )}
                            </div>
                        )}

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

                        <EliteInput
                            label="Confirm Password"
                            icon={Lock}
                            type="password"
                            placeholder="••••••••"
                            value={formData.password_confirm}
                            onChange={(e) => setFormData({ ...formData, password_confirm: e.target.value })}
                            required
                            suppressHydrationWarning
                            className={`transition-colors duration-300 ${formData.password_confirm && formData.password !== formData.password_confirm
                                ? "border-red-500/50 focus:border-red-500"
                                : ""
                                }`}
                        />
                        {formData.password_confirm && formData.password !== formData.password_confirm && (
                            <p className="text-red-400 text-xs mt-1">Passwords do not match</p>
                        )}
                    </div>
                )}

                {/* Step 2: Business DNA */}
                {step === 2 && (
                    <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-300">
                        <EliteInput
                            label="Organization Name"
                            icon={Building2}
                            placeholder="e.g. Asas Al Nawa Trading"
                            value={formData.organization_name}
                            onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                            required
                            autoFocus
                            suppressHydrationWarning
                        />

                        <div className="space-y-2">
                            <label className="text-gray-300 font-medium ml-1">Primary Category</label>
                            <div className="grid grid-cols-2 gap-2">
                                {categories.map((cat) => (
                                    <button
                                        key={cat}
                                        type="button"
                                        onClick={() => setFormData({ ...formData, organization_category: cat })}
                                        className={`p-2 text-xs rounded-lg border transition-all ${formData.organization_category === cat
                                            ? "bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/20"
                                            : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10"
                                            }`}
                                    >
                                        {cat}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}



                <div className="flex gap-3 pt-4">
                    {step > 1 && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleBack}
                            className="flex-1 bg-white/5 border-white/10 text-white hover:bg-white/10 h-11"
                        >
                            <ArrowLeft size={16} className="mr-2" /> Back
                        </Button>
                    )}

                    <Button
                        type="submit"
                        disabled={loading}
                        className={`flex-1 h-11 text-white shadow-lg shadow-blue-900/20 transition-all duration-300 group ${step === 3
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500"
                            : "bg-blue-600 hover:bg-blue-500"
                            }`}
                    >
                        {loading ? (
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : step === 3 ? (
                            <span className="flex items-center justify-center gap-2">
                                Complete Pipeline <CheckCircle size={16} />
                            </span>
                        ) : (
                            <span className="flex items-center justify-center gap-2">
                                Continue <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                            </span>
                        )}
                    </Button>
                </div>

                {error && (
                    <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center animate-in slide-in-from-bottom-2">
                        {error}
                    </div>
                )}

                {step === 1 && (
                    <div className="text-center mt-4">
                        <p className="text-gray-500 text-sm">
                            {t('register.footerText')}{" "}
                            <Link href="/login" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">
                                {t('register.loginLink')}
                            </Link>
                        </p>
                    </div>
                )}
            </form>
        </EliteLayout>
    );
}
