"use client"

import { useState, useEffect } from "react"
// Leaflet must be dynamically imported in Next.js to avoid 'window is not defined' during SSR
import dynamic from "next/dynamic"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { MapPin } from "lucide-react"

// Import the isolated MapView with NO SSR
const MapView = dynamic(() => import("./map-view"), {
    ssr: false,
    loading: () => <div className="h-full w-full flex items-center justify-center bg-slate-100 text-slate-400 text-xs">Loading Map...</div>
})

export interface Coordinates {
    latitude: number
    longitude: number
}

interface LocationPickerProps {
    address: string
    location?: Coordinates | null
    onAddressChange: (val: string) => void
    onLocationChange: (val: Coordinates | null) => void
}

export function LocationPicker({ address, location, onAddressChange, onLocationChange }: LocationPickerProps) {
    const [isMapOpen, setIsMapOpen] = useState(false)
    const [position, setPosition] = useState<[number, number] | null>(
        location ? [location.latitude, location.longitude] : null
    )

    useEffect(() => {
        if (location) {
            setPosition([location.latitude, location.longitude])
        }
    }, [location])

    const handleMapClick = (pos: [number, number]) => {
        setPosition(pos)
        // Pass up to parent
        onLocationChange({ latitude: pos[0], longitude: pos[1] })
    }

    return (
        <div className="space-y-3">
            <div className="flex justify-between items-end">
                <Label className="text-xs font-medium text-slate-700">Business Address</Label>
                <button
                    type="button"
                    onClick={() => setIsMapOpen(!isMapOpen)}
                    className="text-[11px] font-medium text-blue-600 flex items-center gap-1 hover:underline"
                >
                    <MapPin className="h-3 w-3" />
                    {isMapOpen ? "Hide Map" : position ? "Edit Pin" : "Drop Pin on Map"}
                </button>
            </div>

            <div className="relative">
                <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                <Textarea
                    value={address}
                    onChange={e => onAddressChange(e.target.value)}
                    className="pl-9 min-h-[80px] resize-none border-slate-200 focus:border-blue-500 transition-colors"
                    placeholder="Search address or drop pin..."
                />
            </div>

            {isMapOpen && (
                <div className="h-[250px] w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner relative z-0">
                    <MapView position={position} setPosition={handleMapClick} />

                    {/* Overlay hint */}
                    <div className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 rounded text-[10px] text-slate-500 z-[1000] pointer-events-none">
                        Click/Tap to set location
                    </div>
                </div>
            )}

            {position && !isMapOpen && (
                <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Pinned: {position[0].toFixed(5)}, {position[1].toFixed(5)}
                </div>
            )}
        </div>
    )
}
