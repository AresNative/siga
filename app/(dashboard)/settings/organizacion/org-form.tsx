"use client";

import { useActionState } from "react";
import { updateOrgAction, type OrgState } from "@/lib/settings/org-actions";

const initial: OrgState = {};

export function OrgForm({
    tenant,
}: {
    tenant: { id: string; name: string; slug: string; plan: string; created_at: string };
}) {
    const [state, formAction, pending] = useActionState(updateOrgAction, initial);

    return (
        <div className="space-y-6 rounded-xl border border-border bg-card p-6 shadow-sm">
            <form action={formAction} className="space-y-4">
                <div>
                    <label className="mb-1.5 block text-sm font-medium text-muted">Nombre del workspace</label>
                    <input
                        name="name"
                        defaultValue={tenant.name}
                        className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                        required
                    />
                    {state.fieldErrors?.name && (
                        <p className="mt-1 text-xs text-danger">{state.fieldErrors.name}</p>
                    )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-muted">Slug</label>
                        <input
                            value={tenant.slug}
                            disabled
                            className="h-12 w-full rounded-md bg-input px-3 font-mono text-sm text-muted"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-muted">Plan actual</label>
                        <input
                            value={tenant.plan.toUpperCase()}
                            disabled
                            className="h-12 w-full rounded-md bg-input px-3 text-sm font-semibold text-text"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-muted">Creado el</label>
                    <p className="text-sm text-text">{new Date(tenant.created_at).toLocaleString("es-MX")}</p>
                </div>

                {state.error && (
                    <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
                )}
                {state.success && (
                    <p className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">
                        Cambios guardados.
                    </p>
                )}

                <div className="flex justify-end pt-4">
                    <button
                        type="submit"
                        disabled={pending}
                        className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                    >
                        {pending ? "Guardando..." : "Guardar cambios"}
                    </button>
                </div>
            </form>
        </div>
    );
}