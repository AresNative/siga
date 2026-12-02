"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2 } from "lucide-react";
import { createOrdenAction, type OrdenState } from "@/lib/compras/ordenes-actions";

interface Linea {
    key: string;
    producto_id: string;
    cantidad: number;
    costo_unitario: number;
}

export function OrdenForm({
    proveedores,
    productos,
    onSuccess,
}: {
    proveedores: { id: string; nombre: string }[];
    productos: { id: string; sku: string; nombre: string; costo: number }[];
    onSuccess: () => void;
}) {
    const [proveedorId, setProveedorId] = useState(proveedores[0]?.id ?? "");
    const [lineas, setLineas] = useState<Linea[]>([]);
    const [state, setState] = useState<OrdenState>({});
    const [pending, startTransition] = useTransition();

    const total = lineas.reduce((a, l) => a + l.cantidad * l.costo_unitario, 0);

    const addLinea = () => {
        const first = productos[0];
        if (!first) return;
        setLineas((prev) => [
            ...prev,
            { key: crypto.randomUUID(), producto_id: first.id, cantidad: 1, costo_unitario: Number(first.costo) },
        ]);
    };

    const updateLinea = (key: string, patch: Partial<Linea>) => {
        setLineas((prev) => prev.map((l) => (l.key === key ? { ...l, ...patch } : l)));
    };

    const removeLinea = (key: string) => {
        setLineas((prev) => prev.filter((l) => l.key !== key));
    };

    const submit = () => {
        setState({});
        startTransition(async () => {
            const res = await createOrdenAction({}, {
                proveedor_id: proveedorId,
                items: lineas.map(({ key, ...rest }) => rest),
            });
            if (res.success) onSuccess();
            else setState(res);
        });
    };

    return (
        <div className="space-y-4">
            <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Proveedor</label>
                <select
                    value={proveedorId}
                    onChange={(e) => setProveedorId(e.target.value)}
                    className="h-11 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                >
                    {proveedores.map((p) => (
                        <option key={p.id} value={p.id}>{p.nombre}</option>
                    ))}
                </select>
            </div>

            <div>
                <div className="mb-2 flex items-center justify-between">
                    <label className="text-sm font-medium text-muted">Productos</label>
                    <button
                        type="button"
                        onClick={addLinea}
                        className="flex items-center gap-1 rounded-md bg-input px-2.5 py-1.5 text-xs font-medium hover:bg-accent-soft"
                    >
                        <Plus className="size-3.5" /> Agregar línea
                    </button>
                </div>

                {lineas.length === 0 ? (
                    <p className="rounded-md border border-dashed border-border py-6 text-center text-sm text-muted">
                        Sin productos. Presiona "Agregar línea".
                    </p>
                ) : (
                    <div className="space-y-2">
                        {lineas.map((l) => (
                            <div key={l.key} className="grid grid-cols-[1fr_80px_100px_32px] items-center gap-2">
                                <select
                                    value={l.producto_id}
                                    onChange={(e) => {
                                        const prod = productos.find((p) => p.id === e.target.value);
                                        updateLinea(l.key, {
                                            producto_id: e.target.value,
                                            costo_unitario: prod ? Number(prod.costo) : 0,
                                        });
                                    }}
                                    className="h-9 rounded-md bg-input px-2 text-sm text-text outline-none"
                                >
                                    {productos.map((p) => (
                                        <option key={p.id} value={p.id}>{p.sku} — {p.nombre}</option>
                                    ))}
                                </select>
                                <input
                                    type="number"
                                    min={1}
                                    value={l.cantidad}
                                    onChange={(e) => updateLinea(l.key, { cantidad: Number(e.target.value) || 1 })}
                                    className="h-9 rounded-md bg-input px-2 text-sm text-text outline-none"
                                />
                                <input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    value={l.costo_unitario}
                                    onChange={(e) => updateLinea(l.key, { costo_unitario: Number(e.target.value) || 0 })}
                                    className="h-9 rounded-md bg-input px-2 text-sm text-text outline-none"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeLinea(l.key)}
                                    className="rounded-md p-1.5 text-muted hover:bg-danger/10 hover:text-danger"
                                >
                                    <Trash2 className="size-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between border-t border-border pt-4">
                <span className="text-sm text-muted">Total</span>
                <span className="text-lg font-semibold text-text">${total.toFixed(2)}</span>
            </div>

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <button
                onClick={submit}
                disabled={pending || lineas.length === 0}
                className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
            >
                {pending ? "Guardando..." : "Crear orden"}
            </button>
        </div>
    );
}