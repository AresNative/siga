"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Proyecto } from "@/lib/proyectos/types";
import { NuevoProyectoForm } from "./nuevo-proyecto-form";

export function ProyectosClient({ proyectos }: { proyectos: Proyecto[] }) {
    const [showForm, setShowForm] = useState(false);
    const [now, setNow] = useState<Date | null>(null);
    const router = useRouter();
    
    useEffect(() => {
        setNow(new Date());
    }, []);
    return (
        <div className="space-y-6 p-6">
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Proyectos</h1>
                <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-white"
                >
                    + Nuevo proyecto
                </button>
            </header>

            {proyectos.length === 0 ? (
                <p className="rounded-xl border border-dashed border-border p-10 text-center text-sm text-muted">
                    Aún no hay proyectos. Crea el primero para empezar.
                </p>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {proyectos.map((p) => (
                        <Link
                            key={p.id}
                            href={`/proyectos/${p.id}`}
                            className="rounded-xl border border-border bg-card p-4 transition hover:shadow-md"
                        >
                            <h2 className="font-semibold">{p.nombre}</h2>
                            {p.descripcion && (
                                <p className="mt-1 text-sm text-muted line-clamp-2">{p.descripcion}</p>
                            )}
                            <span className="mt-2 inline-block rounded-full bg-accent-soft px-2 py-0.5 text-xs">
                                {p.estado}
                            </span>
                        </Link>
                    ))}
                </div>
            )}

            {showForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setShowForm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <NuevoProyectoForm
                            onClose={() => {
                                setShowForm(false);
                                router.refresh();
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}