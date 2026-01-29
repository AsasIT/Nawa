"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LucideIcon } from "lucide-react";

interface EliteInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    icon?: LucideIcon;
    error?: string;
    suppressHydrationWarning?: boolean;
}

export const EliteInput = React.forwardRef<HTMLInputElement, EliteInputProps>(
    ({ className, label, icon: Icon, error, suppressHydrationWarning, ...props }, ref) => {
        return (
            <div className="space-y-2">
                <Label className="text-gray-300 font-medium ml-1">{label}</Label>
                <div className="relative group">
                    {Icon && (
                        <div className="absolute left-3 top-3 text-gray-500 group-focus-within:text-blue-400 transition-colors">
                            <Icon size={20} />
                        </div>
                    )}
                    <Input
                        ref={ref}
                        className={cn(
                            "h-11 bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-blue-500/50 focus:ring-blue-500/20 transition-all duration-300",
                            Icon && "pl-10",
                            error && "border-red-500/50 focus:border-red-500",
                            className
                        )}
                        suppressHydrationWarning={suppressHydrationWarning}
                        {...props}
                    />
                </div>
                {error && (
                    <p className="text-xs text-red-400 ml-1 animate-in slide-in-from-left-1">{error}</p>
                )}
            </div>
        );
    }
);
EliteInput.displayName = "EliteInput";
