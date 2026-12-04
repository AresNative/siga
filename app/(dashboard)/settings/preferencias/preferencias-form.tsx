"use client";

import { useActionState } from "react";
import { updatePreferencesAction, type PrefState } from "@/lib/settings/preferences-actions";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

const initial: PrefState = {};

export function PreferenciasForm({
    email,
    profile,
}: {
    email: string;
    profile: { full_name: string | null; avatar_url: string | null };
}) {
    const [state, formAction, pending] = useActionState(updatePreferencesAction, initial);

    return (
        <div className="space-y-8">
            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h2 className="text-base font-semibold text-titles">Perfil personal</h2>
                <p className="mt-1 text-xs text-muted">Información visible en toda la organización.</p>

                <form action={formAction} className="mt-6 space-y-4">
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-muted">Correo</label>
                        <input
                            value={email}
                            disabled
                            className="h-12 w-full rounded-md bg-input px-3 text-sm text-muted"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-muted">Nombre completo</label>
                        <input
                            name="full_name"
                            defaultValue={profile.full_name ?? ""}
                            className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                            required
                        />
                        {state.fieldErrors?.full_name && (
                            <p className="mt-1 text-xs text-danger">{state.fieldErrors.full_name}</p>
                        )}
                    </div>
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-muted">URL del avatar</label>
                        <input
                            name="avatar_url"
                            type="url"
                            defaultValue={profile.avatar_url ?? ""}
                            placeholder="https://..."
                            className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                        />
                        {state.fieldErrors?.avatar_url && (
                            <p className="mt-1 text-xs text-danger">{state.fieldErrors.avatar_url}</p>
                        )}
                    </div>

                    {state.error && (
                        <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
                    )}
                    {state.success && (
                        <p className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">
                            Preferencias guardadas.
                        </p>
                    )}

                    <div className="flex justify-end pt-2">
                        <button
                            type="submit"
                            disabled={pending}
                            className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                        >
                            {pending ? "Guardando..." : "Guardar"}
                        </button>
                    </div>
                </form>
            </section>

            <section className="rounded-xl border border-border bg-card p-6 shadow-sm">
                <h2 className="text-base font-semibold text-titles">Apariencia</h2>
                <p className="mt-1 text-xs text-muted">
                    Modo de color, acento y contraste. Se aplica al instante en toda la app.
                </p>
                <div className="mt-4">
                    <ThemeSwitcher />
                </div>
            </section>
        </div>
    );
}