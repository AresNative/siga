import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import type { Proyecto, Sprint, Tarea } from "@/lib/proyectos/types";
import { TableroScrum } from "./tablero-scrum";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default async function ProyectoPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const { tenantId } = await getSession();
    const supabase = await createClient();

    const [proyecto, sprints, tareas] = await Promise.all([
        supabase.from("proyectos").select("*").eq("id", id).eq("tenant_id", tenantId).single(),
        supabase.from("sprints").select("*").eq("proyecto_id", id).order("fecha_inicio"),
        supabase.from("tareas").select("*").eq("proyecto_id", id).order("posicion"),
    ]);

    if (!proyecto.data) return <p>Proyecto no encontrado</p>;

    return (
        <div className="p-6">
        {/* Cabecera con pestañas */}
        <div className="mb-6 flex items-center justify-between border-b border-border pb-2">
            <h1 className="text-2xl font-semibold">{proyecto.data.nombre}</h1>
            <nav className="flex gap-4">
                <Link
                    href={`/proyectos/${id}`}
                    className="text-sm font-medium text-accent-fg underline-offset-4 hover:underline"
                >
                    Tablero Scrum
                </Link>
                <Link
                    href={`/proyectos/${id}/reuniones`}
                    className="text-sm font-medium text-muted hover:text-text"
                >
                    Reuniones
                </Link>
            </nav>
        </div>
        <TableroScrum
            proyecto={proyecto.data as Proyecto}
            sprints={(sprints.data ?? []) as Sprint[]}
            tareasIniciales={(tareas.data ?? []) as Tarea[]}
        />
    </div>
    );
}