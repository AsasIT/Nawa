"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Warehouse } from "lucide-react"

export default function WarehousesPage() {
    const [warehouses, setWarehouses] = useState([])
    const [open, setOpen] = useState(false)
    const [newWarehouse, setNewWarehouse] = useState({ name: "", address: "" })

    const fetchWarehouses = async () => {
        const res = await fetch("http://localhost:8000/warehouses/")
        const data = await res.json()
        setWarehouses(data)
    }

    useEffect(() => {
        fetchWarehouses()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        await fetch("http://localhost:8000/warehouses/", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newWarehouse)
        })
        setOpen(false)
        setNewWarehouse({ name: "", address: "" })
        fetchWarehouses()
    }

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Warehouses</h2>
                <div className="flex items-center space-x-2">
                    <Button onClick={() => setOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" /> Add Warehouse
                    </Button>
                </div>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Date Added</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {warehouses.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="text-center h-24 text-muted-foreground">
                                    No warehouses found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            warehouses.map((w: any) => (
                                <TableRow key={w._id}>
                                    <TableCell className="font-medium flex items-center">
                                        <Warehouse className="mr-2 h-4 w-4 text-slate-500" />
                                        {w.name}
                                    </TableCell>
                                    <TableCell>{w.address || "-"}</TableCell>
                                    <TableCell>{new Date(w.created_at).toLocaleDateString()}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Add Warehouse</DialogTitle>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Warehouse Name</Label>
                            <Input value={newWarehouse.name} onChange={e => setNewWarehouse({ ...newWarehouse, name: e.target.value })} required placeholder="e.g. Main Warehouse" />
                        </div>
                        <div className="space-y-2">
                            <Label>Address (Optional)</Label>
                            <Input value={newWarehouse.address} onChange={e => setNewWarehouse({ ...newWarehouse, address: e.target.value })} placeholder="Location address..." />
                        </div>
                        <DialogFooter>
                            <Button type="submit">Save</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}
