"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { createProveedorAction, type ProveedorState } from "@/lib/compras/proveedores-actions";
import { Building2, Mail, Phone, Hash } from "lucide-react";

const initial: ProveedorState = {};

export function ProveedorForm({ onSuccess }: { onSuccess: () => void }) {
    const [state, formAction, pending] = useActionState(createProveedorAction, initial);

    useEffect(() => {
        if (state.success) {
            onSuccess();
        }
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <FloatingField
                label="Nombre de la empresa"
                name="nombre"
                icon={Building2}
                error={state.fieldErrors?.nombre}
                required
            />
            <div className="grid grid-cols-2 gap-4">
                <FloatingField
                    label="RFC"
                    name="rfc"
                    icon={Hash}
                    error={state.fieldErrors?.rfc}
                />
                <FloatingField
                    label="Teléfono"
                    name="telefono"
                    icon={Phone}
                    error={state.fieldErrors?.telefono}
                />
            </div>
            <FloatingField
                label="Correo electrónico"
                name="email"
                type="email"
                icon={Mail}
                error={state.fieldErrors?.email}
            />

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                    {state.error}
                </p>
            )}

            <div className="flex justify-end gap-2 pt-4">
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast transition-shadow hover:shadow-md disabled:opacity-70"
                >
                    {pending ? "Guardando..." : "Guardar proveedor"}
                </button>
            </div>
        </form>
    );
}