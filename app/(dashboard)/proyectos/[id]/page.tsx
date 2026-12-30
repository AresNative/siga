import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import type { Proyecto, Sprint, Tarea } from "@/lib/proyectos/types";
import { TableroScrum } from "./tablero-scrum";

export default async function ProyectoPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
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
        <TableroScrum
            proyecto={proyecto.data as Proyecto}
            sprints={(sprints.data ?? []) as Sprint[]}
            tareasIniciales={(tareas.data ?? []) as Tarea[]}
        />
    );
}