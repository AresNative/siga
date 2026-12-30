import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import type { Proyecto } from "@/lib/proyectos/types";
import { ProyectosClient } from "./proyectos-client";

export default async function ProyectosPage() {
    const { tenantId } = await getSession();
    const supabase = await createClient();

    const { data: proyectos } = await supabase
        .from("proyectos")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false });

    return (
        <ProyectosClient
            proyectos={(proyectos ?? []) as Proyecto[]}
        />
    );
}