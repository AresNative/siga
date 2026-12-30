import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import Link from "next/link";
import type { Proyecto } from "@/lib/proyectos/types";

export default async function ProyectosPage() {
    const { tenantId } = await getSession();
    const supabase = await createClient();

    const { data: proyectos } = await supabase
        .from("proyectos")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false });

    return (
        <div className="space-y-6 p-6">
            <header className="flex items-center justify-between">
                <h1 className="text-2xl font-semibold">Proyectos</h1>
                {/* Botón para nuevo proyecto (puedes usar un modal o redirigir a /proyectos/nuevo) */}
            </header>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(proyectos as Proyecto[] | null)?.map((p) => (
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
        </div>
    );
}