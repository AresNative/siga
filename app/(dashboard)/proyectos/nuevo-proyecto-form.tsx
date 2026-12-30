"use client";

import { useState, useTransition } from "react";
import { saveProyectoAction } from "@/lib/proyectos/actions";

export function NuevoProyectoForm({ onClose }: { onClose: () => void }) {
    const [pending, start] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setError(null);
        start(async () => {
            const res = await saveProyectoAction({
                nombre: form.get("nombre"),
                descripcion: form.get("descripcion") || undefined,
                estado: "activo",
            });
            if (res.error) return setError(res.error);
            onClose();
        });
    };

    const input =
        "w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";

    return (
        <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Nuevo proyecto</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar"
                    className="rounded-full p-1 text-muted hover:bg-accent-soft"
                >
                    ✕
                </button>
            </div>

            <input name="nombre" placeholder="Nombre del proyecto" required className={input} autoFocus />
            <textarea
                name="descripcion"
                placeholder="Descripción (opcional)"
                rows={3}
                className={input}
            />

            {error && (
                <p role="alert" className="text-sm text-danger">
                    {error}
                </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-3 py-2 text-sm text-muted">
                    Cancelar
                </button>
                <button
                    type="submit"
                    disabled={pending}
                    className="rounded-xl bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                    {pending ? "Creando…" : "Crear proyecto"}
                </button>
            </div>
        </form>
    );
}