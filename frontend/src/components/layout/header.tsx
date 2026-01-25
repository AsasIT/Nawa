"use client"

import { MobileSidebar } from "@/components/layout/sidebar"
import { Button } from "@/components/ui/button"
import { Bell } from "lucide-react"
import { LanguageSwitcher } from "./language-switcher"

export function Navbar() {
    return (
        <div className="sticky top-0 z-40 flex items-center p-4 header-glass">
            <MobileSidebar />
            <div className="flex w-full justify-end items-center gap-2">
                <LanguageSwitcher />
                <Button variant="ghost" size="icon">
                    <Bell className="h-5 w-5" />
                </Button>
                {/* <UserButton /> Placeholder for user profile */}
                <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-sm font-medium">
                    AD
                </div>
            </div>
        </div>
    );
}
