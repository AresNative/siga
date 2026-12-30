"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveProyectoAction } from "@/lib/proyectos/actions";

export function NuevoProyectoForm() {
    const router = useRouter();
    const [pending, start] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
            const res = await saveProyectoAction({
                nombre: form.get("nombre"),
                descripcion: form.get("descripcion"),
                estado: "activo",
            });
            if (res.error) return setError(res.error);
            router.push("/proyectos");
            router.refresh();
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-border bg-card p-6">
            <h2 className="text-lg font-semibold">Nuevo proyecto</h2>
            <input
                name="nombre"
                placeholder="Nombre del proyecto"
                required
                className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
            />
            <textarea
                name="descripcion"
                placeholder="Descripción (opcional)"
                rows={3}
                className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm"
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <button
                type="submit"
                disabled={pending}
                className="rounded-xl bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
                {pending ? "Guardando…" : "Crear proyecto"}
            </button>
        </form>
    );
}