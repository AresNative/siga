"use client";

import { useState } from "react";
import { X, TrendingUp, Receipt } from "lucide-react";
import { cancelarVentaAction } from "@/lib/ventas/actions";

interface Venta {
    id: string;
    folio: number;
    total: number;
    metodo_pago: string;
    estatus: string;
    created_at: string;
    clientes: { nombre: string } | null;
}

const ESTATUS_STYLE: Record<string, string> = {
    completada: "bg-success/15 text-success",
    pendiente: "bg-warning/15 text-warning",
    cancelada: "bg-danger/15 text-danger",
};

const METODO_LABEL: Record<string, string> = {
    efectivo: "Efectivo",
    tarjeta: "Tarjeta",
    transferencia: "Transferencia",
    credito: "Crédito",
};

export function HistorialClient({
    ventas,
    totalMes,
    countMes,
    canCancel,
}: {
    ventas: Venta[];
    totalMes: number;
    countMes: number;
    canCancel: boolean;
}) {
    const [error, setError] = useState<string | null>(null);

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-semibold text-titles">Historial de ventas</h1>
                <p className="mt-1 text-sm text-muted">Últimas 100 transacciones.</p>
            </header>

            {/* Mini reportes */}
            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 text-xs text-muted">
                        <TrendingUp className="size-3.5" /> Ventas del mes
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-text">${totalMes.toFixed(2)}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 text-xs text-muted">
                        <Receipt className="size-3.5" /> Transacciones
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-text">{countMes}</p>
                </div>
                <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
                    <div className="flex items-center gap-2 text-xs text-muted">
                        <TrendingUp className="size-3.5" /> Ticket promedio
                    </div>
                    <p className="mt-2 text-2xl font-semibold text-text">
                        ${countMes === 0 ? "0.00" : (totalMes / countMes).toFixed(2)}
                    </p>
                </div>
            </div>

            {error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{error}</p>
            )}

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">Folio</th>
                            <th className="px-6 py-4 font-medium">Cliente</th>
                            <th className="px-6 py-4 font-medium">Método</th>
                            <th className="px-6 py-4 font-medium">Estatus</th>
                            <th className="px-6 py-4 font-medium text-right">Total</th>
                            <th className="px-6 py-4 font-medium text-right">Fecha</th>
                            {canCancel && <th className="px-6 py-4 font-medium text-right"></th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {ventas.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-muted">
                                    Aún no hay ventas registradas.
                                </td>
                            </tr>
                        ) : (
                            ventas.map((v) => (
                                <tr key={v.id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4 font-mono text-xs">#{String(v.folio).padStart(4, "0")}</td>
                                    <td className="px-6 py-4 text-text">{v.clientes?.nombre ?? "Público general"}</td>
                                    <td className="px-6 py-4 text-muted">{METODO_LABEL[v.metodo_pago] ?? v.metodo_pago}</td>
                                    <td className="px-6 py-4">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${ESTATUS_STYLE[v.estatus] ?? ""}`}>
                                            {v.estatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right font-medium">${Number(v.total).toFixed(2)}</td>
                                    <td className="px-6 py-4 text-right text-xs text-muted">
                                        {new Date(v.created_at).toLocaleString("es-MX")}
                                    </td>
                                    {canCancel && (
                                        <td className="px-6 py-4 text-right">
                                            {v.estatus !== "cancelada" && (
                                                <button
                                                    onClick={async () => {
                                                        if (confirm(`¿Cancelar venta #${v.folio}? Se restaurará el stock.`)) {
                                                            const res = await cancelarVentaAction(v.id);
                                                            if (res.error) setError(res.error);
                                                        }
                                                    }}
                                                    className="rounded-md p-1.5 text-muted hover:bg-danger/10 hover:text-danger"
                                                    title="Cancelar venta"
                                                >
                                                    <X className="size-4" />
                                                </button>
                                            )}
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}