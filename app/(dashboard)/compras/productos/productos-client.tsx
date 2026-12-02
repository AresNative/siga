"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ProductoForm } from "./producto-form";
import { deleteProductoAction } from "@/lib/compras/productos-actions";

interface Producto {
    id: string;
    sku: string;
    nombre: string;
    precio: number;
    costo: number;
    stock: number;
}

export function ProductosClient({ initialData }: { initialData: Producto[] }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Productos</h1>
                    <p className="mt-1 text-sm text-muted">Catálogo de productos para compras y ventas.</p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md"
                >
                    <Plus className="size-4" /> Nuevo producto
                </button>
            </header>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">SKU</th>
                            <th className="px-6 py-4 font-medium">Nombre</th>
                            <th className="px-6 py-4 font-medium text-right">Costo</th>
                            <th className="px-6 py-4 font-medium text-right">Precio</th>
                            <th className="px-6 py-4 font-medium text-right">Stock</th>
                            <th className="px-6 py-4 font-medium text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {initialData.length === 0 ? (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-muted">
                                    Aún no hay productos. Crea el primero.
                                </td>
                            </tr>
                        ) : (
                            initialData.map((p) => (
                                <tr key={p.id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4 font-mono text-xs text-muted">{p.sku}</td>
                                    <td className="px-6 py-4 font-medium text-text">{p.nombre}</td>
                                    <td className="px-6 py-4 text-right text-muted">${Number(p.costo).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right font-medium text-text">${Number(p.precio).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right text-muted">{p.stock}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={async () => {
                                                if (confirm(`¿Eliminar ${p.nombre}?`)) await deleteProductoAction(p.id);
                                            }}
                                            className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Registrar Producto">
                <ProductoForm onSuccess={() => setIsOpen(false)} />
            </Modal>
        </div>
    );
}