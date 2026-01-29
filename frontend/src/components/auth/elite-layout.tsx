"use client";

import { cn } from "@/lib/utils";
import { ShieldCheck } from "lucide-react";

interface EliteLayoutProps {
    children: React.ReactNode;
    title: string;
    subtitle?: string;
}

export function EliteLayout({ children, title, subtitle }: EliteLayoutProps) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-[#0a0f1c]">
            {/* Mesh Gradient Background */}
            <div className="absolute inset-0 z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-900/30 rounded-full blur-[120px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-indigo-900/30 rounded-full blur-[120px]" />
                <div className="absolute top-[40%] left-[50%] translate-x-[-50%] w-[500px] h-[500px] bg-blue-600/10 rounded-full blur-[100px]" />
            </div>

            {/* Glass Card */}
            <div className="relative z-10 w-full max-w-md p-4 animate-in fade-in zoom-in duration-500">
                <div className="backdrop-blur-xl bg-black/40 border border-white/10 rounded-2xl shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)] p-8 relative overflow-hidden group">

                    {/* Subtle Gradient Border Effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-transparent to-indigo-500/10 pointer-events-none" />

                    {/* Header */}
                    <div className="text-center mb-8 relative z-10">
                        <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent pb-2">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="text-gray-400 text-sm">{subtitle}</p>
                        )}
                    </div>

                    {/* Content */}
                    <div className="relative z-10">
                        {children}
                    </div>

                    {/* Security Seal */}
                    <div className="mt-8 pt-6 border-t border-white/5 flex items-center justify-center gap-2 text-xs text-blue-400/60 font-medium relative z-10">
                        <ShieldCheck size={14} className="animate-pulse" />
                        <span>SEALED & SECURED BY NAWA OS</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
