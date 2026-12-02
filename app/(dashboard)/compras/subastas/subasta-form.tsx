"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { createSubastaAction, type SubastaState } from "@/lib/compras/subastas-actions";

const initial: SubastaState = {};

export function SubastaForm({ onSuccess }: { onSuccess: () => void }) {
    const [state, formAction, pending] = useActionState(createSubastaAction, initial);

    useEffect(() => {
        if (state.success) onSuccess();
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <FloatingField label="Título" name="titulo" error={state.fieldErrors?.titulo} required />
            <FloatingField label="Descripción (opcional)" name="descripcion" error={state.fieldErrors?.descripcion} />
            <FloatingField label="Precio base (MXN)" name="precio_base" error={state.fieldErrors?.precio_base} required />
            <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Cierra el</label>
                <input
                    type="datetime-local"
                    name="cierra_en"
                    required
                    className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                />
            </div>

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                >
                    {pending ? "Creando..." : "Crear subasta"}
                </button>
            </div>
        </form>
    );
}