"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { createEmpleadoAction, type EmpleadoState } from "@/lib/empleados/actions";
import { User, Hash, Mail, Phone, Briefcase, Building2, DollarSign } from "lucide-react";

const initial: EmpleadoState = {};

export function EmpleadoForm({ onSuccess }: { onSuccess: () => void }) {
    const [state, formAction, pending] = useActionState(createEmpleadoAction, initial);

    useEffect(() => {
        if (state.success) onSuccess();
    }, [state.success, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="Número" name="numero_empleado" icon={Hash} error={state.fieldErrors?.numero_empleado} required />
                <FloatingField label="Nombre completo" name="nombre" icon={User} error={state.fieldErrors?.nombre} required />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="Correo" name="email" type="email" icon={Mail} error={state.fieldErrors?.email} />
                <FloatingField label="Teléfono" name="telefono" icon={Phone} error={state.fieldErrors?.telefono} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="Puesto" name="puesto" icon={Briefcase} error={state.fieldErrors?.puesto} />
                <FloatingField label="Departamento" name="departamento" icon={Building2} error={state.fieldErrors?.departamento} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <FloatingField label="Sueldo diario" name="sueldo_diario" icon={DollarSign} error={state.fieldErrors?.sueldo_diario} />
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-muted">Fecha de ingreso</label>
                    <input
                        type="date"
                        name="fecha_ingreso"
                        className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                    />
                </div>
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
                    {pending ? "Guardando..." : "Guardar empleado"}
                </button>
            </div>
        </form>
    );
}