"use client";

import { useState } from "react";
import { Plus, ShoppingCart } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { OrdenForm } from "./orden-form";

const ESTATUS_BADGE: Record<string, string> = {
    borrador: "bg-input text-muted",
    enviada: "bg-info/15 text-info",
    recibida: "bg-success/15 text-success",
    cancelada: "bg-danger/15 text-danger",
};

export function OrdenesClient({
    ordenes,
    proveedores,
    productos,
}: {
    ordenes: any[];
    proveedores: { id: string; nombre: string }[];
    productos: { id: string; sku: string; nombre: string; costo: number }[];
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Órdenes de compra</h1>
                    <p className="mt-1 text-sm text-muted">Genera y da seguimiento a tus compras.</p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    disabled={proveedores.length === 0 || productos.length === 0}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
                    title={
                        proveedores.length === 0 || productos.length === 0
                            ? "Necesitas al menos un proveedor y un producto"
                            : undefined
                    }
                >
                    <Plus className="size-4" /> Nueva orden
                </button>
            </header>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">Folio</th>
                            <th className="px-6 py-4 font-medium">Proveedor</th>
                            <th className="px-6 py-4 font-medium">Estatus</th>
                            <th className="px-6 py-4 font-medium text-right">Total</th>
                            <th className="px-6 py-4 font-medium text-right">Fecha</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {ordenes.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-muted">
                                    Aún no hay órdenes.
                                </td>
                            </tr>
                        ) : (
                            ordenes.map((o) => (
                                <tr key={o.id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4 font-mono text-xs">#{String(o.folio).padStart(4, "0")}</td>
                                    <td className="px-6 py-4 text-text">{o.proveedores?.nombre ?? "—"}</td>
                                    <td className="px-6 py-4">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${ESTATUS_BADGE[o.estatus] ?? ""}`}>
                                            {o.estatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium">${Number(o.total).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right text-xs text-muted">
                                        {new Date(o.created_at).toLocaleDateString("es-MX")}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Nueva Orden de Compra">
                <OrdenForm
                    proveedores={proveedores}
                    productos={productos}
                    onSuccess={() => setIsOpen(false)}
                />
            </Modal>
        </div>
    );
}