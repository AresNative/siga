"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { createClienteAction, type ClienteState } from "@/lib/ventas/actions";
import { User, Hash, Mail, Phone, MapPin } from "lucide-react";

const initial: ClienteState = {};

export function ClienteForm({ onSuccess }: { onSuccess: () => void }) {
    const [state, formAction, pending] = useActionState(createClienteAction, initial);

    useEffect(() => {
        if (state.success) onSuccess();
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <FloatingField label="Nombre" name="nombre" icon={User} error={state.fieldErrors?.nombre} required />
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="RFC" name="rfc" icon={Hash} error={state.fieldErrors?.rfc} />
                <FloatingField label="Teléfono" name="telefono" icon={Phone} error={state.fieldErrors?.telefono} />
            </div>
            <FloatingField label="Correo" name="email" type="email" icon={Mail} error={state.fieldErrors?.email} />
            <FloatingField label="Dirección" name="direccion" icon={MapPin} error={state.fieldErrors?.direccion} />

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                >
                    {pending ? "Guardando..." : "Guardar cliente"}
                </button>
            </div>
        </form>
    );
}