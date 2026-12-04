"use client";

import { useMemo, useState, useTransition } from "react";
import { Plus, Minus, Trash2, Search, ShoppingBag, CheckCircle2 } from "lucide-react";
import { registrarVentaAction } from "@/lib/ventas/actions";

interface Producto {
    id: string;
    sku: string;
    nombre: string;
    precio: number;
    stock: number;
}

interface Cliente {
    id: string;
    nombre: string;
}

interface Linea {
    producto_id: string;
    nombre: string;
    precio: number;
    cantidad: number;
    stock_max: number;
}

const IVA = 0.16;

export function PosClient({
    productos,
    clientes,
}: {
    productos: Producto[];
    clientes: Cliente[];
}) {
    const [busqueda, setBusqueda] = useState("");
    const [lineas, setLineas] = useState<Linea[]>([]);
    const [clienteId, setClienteId] = useState<string>("");
    const [metodoPago, setMetodoPago] = useState<"efectivo" | "tarjeta" | "transferencia" | "credito">("efectivo");
    const [error, setError] = useState<string | null>(null);
    const [ventaId, setVentaId] = useState<string | null>(null);
    const [pending, startTransition] = useTransition();

    const productosFiltrados = useMemo(() => {
        const q = busqueda.trim().toLowerCase();
        if (!q) return productos.filter((p) => p.stock > 0).slice(0, 20);
        return productos
            .filter(
                (p) =>
                    p.stock > 0 &&
                    (p.nombre.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
            )
            .slice(0, 20);
    }, [busqueda, productos]);

    const subtotal = lineas.reduce((acc, l) => acc + l.precio * l.cantidad, 0);
    const impuestos = subtotal * IVA;
    const total = subtotal + impuestos;

    const agregar = (p: Producto) => {
        setLineas((prev) => {
            const existing = prev.find((l) => l.producto_id === p.id);
            if (existing) {
                if (existing.cantidad >= p.stock) return prev;
                return prev.map((l) =>
                    l.producto_id === p.id ? { ...l, cantidad: l.cantidad + 1 } : l
                );
            }
            return [
                ...prev,
                {
                    producto_id: p.id,
                    nombre: p.nombre,
                    precio: Number(p.precio),
                    cantidad: 1,
                    stock_max: p.stock,
                },
            ];
        });
    };

    const cambiarCantidad = (id: string, delta: number) => {
        setLineas((prev) =>
            prev
                .map((l) =>
                    l.producto_id === id
                        ? { ...l, cantidad: Math.max(0, Math.min(l.stock_max, l.cantidad + delta)) }
                        : l
                )
                .filter((l) => l.cantidad > 0)
        );
    };

    const quitar = (id: string) => {
        setLineas((prev) => prev.filter((l) => l.producto_id !== id));
    };

    const submit = () => {
        if (lineas.length === 0) return;
        setError(null);
        startTransition(async () => {
            const res = await registrarVentaAction({
                cliente_id: clienteId || null,
                metodo_pago: metodoPago,
                items: lineas.map((l) => ({ producto_id: l.producto_id, cantidad: l.cantidad })),
            });
            if (res.success) {
                setVentaId(res.ventaId ?? null);
                setLineas([]);
                setClienteId("");
                setBusqueda("");
            } else {
                setError(res.error ?? "Error al registrar venta");
            }
        });
    };

    // Pantalla de éxito
    if (ventaId) {
        return (
            <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
                <CheckCircle2 className="mx-auto size-12 text-success" />
                <h2 className="mt-4 text-xl font-semibold text-titles">Venta registrada</h2>
                <p className="mt-2 text-sm text-muted">Folio: <span className="font-mono">{ventaId.slice(0, 8)}</span></p>
                <button
                    onClick={() => setVentaId(null)}
                    className="mt-6 flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-contrast"
                >
                    Nueva venta
                </button>
            </div>
        );
    }

    return (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_400px]">
            {/* Catálogo */}
            <div className="space-y-4">
                <header>
                    <h1 className="text-2xl font-semibold text-titles">Nueva venta</h1>
                    <p className="mt-1 text-sm text-muted">Busca productos y agrégalos al carrito.</p>
                </header>

                <label className="relative block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        placeholder="Buscar por nombre o SKU…"
                        className="h-11 w-full rounded-md border border-border bg-card pl-9 pr-3 text-sm outline-none focus:ring-2 focus:ring-accent"
                    />
                </label>

                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {productosFiltrados.length === 0 ? (
                        <p className="col-span-full rounded-lg border border-dashed border-border py-8 text-center text-sm text-muted">
                            Sin productos disponibles.
                        </p>
                    ) : (
                        productosFiltrados.map((p) => (
                            <button
                                key={p.id}
                                onClick={() => agregar(p)}
                                className="flex flex-col items-start gap-1 rounded-lg border border-border bg-card p-3 text-left transition-all hover:border-accent/40 hover:shadow-sm"
                            >
                                <span className="text-xs text-muted">{p.sku}</span>
                                <span className="font-medium text-text">{p.nombre}</span>
                                <div className="flex w-full items-center justify-between text-sm">
                                    <span className="font-semibold text-text">${Number(p.precio).toFixed(2)}</span>
                                    <span className="text-xs text-muted">Stock: {p.stock}</span>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            {/* Carrito */}
            <aside className="sticky top-20 h-fit rounded-xl border border-border bg-card p-5 shadow-sm">
                <header className="flex items-center gap-2 border-b border-border pb-3">
                    <ShoppingBag className="size-4 text-muted" />
                    <h2 className="text-sm font-semibold text-titles">Carrito</h2>
                    {lineas.length > 0 && (
                        <span className="ml-auto rounded-full bg-accent-soft px-2 py-0.5 text-xs font-medium text-accent-fg">
                            {lineas.reduce((a, l) => a + l.cantidad, 0)} items
                        </span>
                    )}
                </header>

                <div className="mt-3 max-h-[300px] space-y-2 overflow-y-auto">
                    {lineas.length === 0 ? (
                        <p className="py-6 text-center text-sm text-muted">
                            Agrega productos para comenzar.
                        </p>
                    ) : (
                        lineas.map((l) => (
                            <div key={l.producto_id} className="flex items-center gap-2 rounded-md bg-bg/50 p-2">
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-text">{l.nombre}</p>
                                    <p className="text-xs text-muted">${l.precio.toFixed(2)} c/u</p>
                                </div>
                                <div className="flex items-center gap-1">
                                    <button
                                        onClick={() => cambiarCantidad(l.producto_id, -1)}
                                        className="rounded p-1 text-muted hover:bg-input"
                                    >
                                        <Minus className="size-3.5" />
                                    </button>
                                    <span className="w-6 text-center text-sm font-medium">{l.cantidad}</span>
                                    <button
                                        onClick={() => cambiarCantidad(l.producto_id, 1)}
                                        disabled={l.cantidad >= l.stock_max}
                                        className="rounded p-1 text-muted hover:bg-input disabled:opacity-40"
                                    >
                                        <Plus className="size-3.5" />
                                    </button>
                                </div>
                                <button
                                    onClick={() => quitar(l.producto_id)}
                                    className="rounded p-1 text-muted hover:text-danger"
                                >
                                    <Trash2 className="size-3.5" />
                                </button>
                            </div>
                        ))
                    )}
                </div>

                <div className="mt-4 space-y-2 border-t border-border pt-3 text-sm">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted">Cliente (opcional)</label>
                        <select
                            value={clienteId}
                            onChange={(e) => setClienteId(e.target.value)}
                            className="h-9 w-full rounded-md bg-input px-2 text-sm outline-none"
                        >
                            <option value="">Público general</option>
                            {clientes.map((c) => (
                                <option key={c.id} value={c.id}>{c.nombre}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-muted">Método de pago</label>
                        <select
                            value={metodoPago}
                            onChange={(e) => setMetodoPago(e.target.value as typeof metodoPago)}
                            className="h-9 w-full rounded-md bg-input px-2 text-sm outline-none"
                        >
                            <option value="efectivo">Efectivo</option>
                            <option value="tarjeta">Tarjeta</option>
                            <option value="transferencia">Transferencia</option>
                            <option value="credito">Crédito</option>
                        </select>
                    </div>
                </div>

                <div className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
                    <div className="flex justify-between text-muted">
                        <span>Subtotal</span>
                        <span>${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-muted">
                        <span>IVA (16%)</span>
                        <span>${impuestos.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-base font-semibold text-text">
                        <span>Total</span>
                        <span>${total.toFixed(2)}</span>
                    </div>
                </div>

                {error && (
                    <p className="mt-3 rounded-md bg-danger/10 px-3 py-2 text-xs text-danger">{error}</p>
                )}

                <button
                    onClick={submit}
                    disabled={pending || lineas.length === 0}
                    className="mt-4 flex h-11 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-50"
                >
                    {pending ? "Registrando…" : `Cobrar $${total.toFixed(2)}`}
                </button>
            </aside>
        </div>
    );
}