// app/(auth)/onboarding/onboarding-form.tsx
"use client";

import { useActionState } from "react";
import { Building2 } from "lucide-react";
import { FloatingField } from "@/components/auth/floating-field";
import { createWorkspaceAction, type ActionState } from "@/lib/auth/actions";

const initial: ActionState = {};

export function OnboardingForm() {
    const [state, formAction, pending] = useActionState(createWorkspaceAction, initial);

    return (
        <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
            <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-text">
                Crea tu espacio de trabajo
            </h1>
            <p className="mt-1 text-sm text-muted">
                Aquí vivirán tus compras, ventas, empleados y proyectos. Podrás invitar a tu equipo después.
            </p>

            <form action={formAction} className="mt-8">
                <FloatingField
                    label="Nombre del workspace"
                    name="workspaceName"
                    icon={Building2}
                    placeholder="Distribuidora del Norte"
                    error={state.fieldErrors?.workspaceName}
                    required
                />
                {state.error && (
                    <p role="alert" className="mb-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                        {state.error}
                    </p>
                )}
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-contrast transition-shadow duration-200 hover:shadow-md disabled:opacity-70"
                >
                    {pending && (
                        <span className="size-4 animate-spin rounded-full border-2 border-primary-contrast/30 border-t-primary-contrast" />
                    )}
                    {pending ? "Creando..." : "Crear workspace"}
                </button>
            </form>
        </div>
    );
}