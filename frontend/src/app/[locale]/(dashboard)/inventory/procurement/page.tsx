"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export default function ProcurementPage() {
    const [orders, setOrders] = useState([])

    const fetchOrders = async () => {
        const res = await fetch("http://localhost:8000/procurement/")
        const data = await res.json()
        setOrders(data)
    }

    useEffect(() => {
        fetchOrders()
    }, [])

    return (
        <div className="flex-1 space-y-4 p-8 pt-6">
            <div className="flex items-center justify-between space-y-2">
                <h2 className="text-3xl font-bold tracking-tight">Procurement</h2>
                <div className="flex items-center space-x-2">
                    <Button>
                        <Plus className="mr-2 h-4 w-4" /> New Order
                    </Button>
                </div>
            </div>

            <div className="rounded-md border bg-white">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>PO #</TableHead>
                            <TableHead>Supplier</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Expected Delivery</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {orders.map((po: any) => (
                            <TableRow key={po._id}>
                                <TableCell className="font-medium">{po._id.substring(0, 8)}</TableCell>
                                <TableCell>{po.supplier_id}</TableCell>
                                <TableCell>
                                    <Badge variant="outline">{po.status}</Badge>
                                </TableCell>
                                <TableCell>{new Date(po.created_at).toLocaleDateString()}</TableCell>
                                <TableCell>{po.expected_delivery ? new Date(po.expected_delivery).toLocaleDateString() : "-"}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
