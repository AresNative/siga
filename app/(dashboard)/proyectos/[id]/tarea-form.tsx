"use client";

import { useState, useTransition } from "react";
import { saveTareaAction } from "@/lib/proyectos/actions";
import type { EstadoTarea, Prioridad } from "@/lib/proyectos/types";

export function TareaForm({
    proyectoId,
    estadoInicial = "backlog",
    onClose,
}: {
    proyectoId: string;
    estadoInicial?: EstadoTarea;
    onClose: () => void;
}) {
    const [pending, start] = useTransition();
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        setError(null);
        start(async () => {
            const res = await saveTareaAction({
                proyecto_id: proyectoId,
                sprint_id: null,
                titulo: form.get("titulo"),
                descripcion: form.get("descripcion") || undefined,
                estado: form.get("estado") as EstadoTarea,
                prioridad: form.get("prioridad") as Prioridad,
                story_points: Number(form.get("story_points")) || 0,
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
                <h2 className="text-lg font-semibold">Nueva tarea</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Cerrar"
                    className="rounded-full p-1 text-muted hover:bg-accent-soft"
                >
                    ✕
                </button>
            </div>

            <input name="titulo" placeholder="Título" required className={input} autoFocus />
            <textarea name="descripcion" placeholder="Descripción (opcional)" rows={2} className={input} />

            <div className="grid grid-cols-3 gap-2">
                <select name="estado" defaultValue={estadoInicial} aria-label="Estado" className={input}>
                    <option value="backlog">Backlog</option>
                    <option value="todo">Por hacer</option>
                    <option value="in_progress">En progreso</option>
                    <option value="review">En revisión</option>
                    <option value="done">Hecho</option>
                </select>
                <select name="prioridad" defaultValue="media" aria-label="Prioridad" className={input}>
                    <option value="baja">Baja</option>
                    <option value="media">Media</option>
                    <option value="alta">Alta</option>
                    <option value="urgente">Urgente</option>
                </select>
                <input
                    type="number"
                    name="story_points"
                    placeholder="Pts"
                    min={0}
                    defaultValue={0}
                    aria-label="Story points"
                    className={input}
                />
            </div>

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
                    {pending ? "Guardando…" : "Guardar"}
                </button>
            </div>
        </form>
    );
}