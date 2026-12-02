"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { createProductoAction, type ProductoState } from "@/lib/compras/productos-actions";
import { Package, Hash, DollarSign, Boxes } from "lucide-react";

const initial: ProductoState = {};

export function ProductoForm({ onSuccess }: { onSuccess: () => void }) {
    const [state, formAction, pending] = useActionState(createProductoAction, initial);

    useEffect(() => {
        if (state.success) onSuccess();
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="SKU" name="sku" icon={Hash} error={state.fieldErrors?.sku} required />
                <FloatingField label="Nombre" name="nombre" icon={Package} error={state.fieldErrors?.nombre} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="Costo" name="costo" type="text" icon={DollarSign} error={state.fieldErrors?.costo} required />
                <FloatingField label="Precio" name="precio" type="text" icon={DollarSign} error={state.fieldErrors?.precio} required />
            </div>
            <FloatingField label="Stock inicial" name="stock" icon={Boxes} error={state.fieldErrors?.stock} required />

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-10 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                >
                    {pending ? "Guardando..." : "Guardar producto"}
                </button>
            </div>
        </form>
    );
}