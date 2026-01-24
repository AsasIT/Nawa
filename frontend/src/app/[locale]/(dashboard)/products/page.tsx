"use client"

import { Button } from "@/components/ui/button"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { useEffect, useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"

interface Product {
    _id: string;
    name: string;
    price: number;
    description?: string;
    images?: string[];
    stock_quantity: number;
    category?: string;
}

import { ProductForm } from "@/components/products/product-form"
import { useTranslations } from "next-intl"

export default function ProductsPage() {
    const t = useTranslations('Products');
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchProducts = () => {
        setLoading(true);
        fetch("http://localhost:8000/products/")
            .then((res) => res.json())
            .then((data) => {
                setProducts(data);
                setLoading(false);
            })
            .catch((err) => {
                console.error("Failed to fetch products", err);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    return (
        <div className="flex-1 space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold tracking-tight">{t('title')}</h2>
                <ProductForm onProductCreated={fetchProducts} />
            </div>

            <div className="border rounded-md">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="w-[80px] text-start">{t('columns.image')}</TableHead>
                            <TableHead className="text-start">{t('columns.name')}</TableHead>
                            <TableHead className="text-start">{t('columns.category')}</TableHead>
                            <TableHead className="text-start">{t('columns.stock')}</TableHead>
                            <TableHead className="text-end">{t('columns.price')}</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    {t('loading')}
                                </TableCell>
                            </TableRow>
                        ) : products.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    {t('noProducts')}
                                </TableCell>
                            </TableRow>
                        ) : (
                            products.map((product) => (
                                <TableRow key={product._id}>
                                    <TableCell>
                                        <Avatar className="h-9 w-9 rounded-sm">
                                            <AvatarImage src={product.images?.[0]} alt={product.name} />
                                            <AvatarFallback className="rounded-sm">
                                                {product.name.substring(0, 2).toUpperCase()}
                                            </AvatarFallback>
                                        </Avatar>
                                    </TableCell>
                                    <TableCell className="font-medium">
                                        <div className="flex flex-col">
                                            <span>{product.name}</span>
                                            <span className="text-xs text-muted-foreground truncate max-w-[200px]">{product.description}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline" className="capitalize">
                                            {product.category || "Uncategorized"}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {product.stock_quantity}
                                            {product.stock_quantity <= 5 && (
                                                <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">Low</Badge>
                                            )}
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-end font-medium">
                                        {product.price.toLocaleString()} SAR
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
