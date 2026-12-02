"use client";

import { useState, useTransition } from "react";
import { pujarAction, type SubastaState } from "@/lib/compras/subastas-actions";

export function PujaForm({
    subasta,
    onSuccess,
}: {
    subasta: { id: string; precio_base: number; mejor_puja: number | null; titulo: string };
    onSuccess: () => void;
}) {
    const min = subasta.mejor_puja ?? subasta.precio_base;
    const [monto, setMonto] = useState<number>(Number(min) + 100);
    const [state, setState] = useState<SubastaState>({});
    const [pending, startTransition] = useTransition();

    const submit = () => {
        setState({});
        startTransition(async () => {
            const res = await pujarAction(subasta.id, monto);
            if (res.success) onSuccess();
            else setState(res);
        });
    };

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted">
                Puja mínima actual: <span className="font-semibold text-text">${Number(min).toFixed(2)}</span>
            </p>
            <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Tu oferta (MXN)</label>
                <input
                    type="number"
                    min={Number(min) + 0.01}
                    step="0.01"
                    value={monto}
                    onChange={(e) => setMonto(Number(e.target.value))}
                    className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                />
            </div>

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <button
                onClick={submit}
                disabled={pending}
                className="flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
            >
                {pending ? "Enviando..." : "Enviar puja"}
            </button>
        </div>
    );
}