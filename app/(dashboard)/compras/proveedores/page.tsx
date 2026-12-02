import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { ProveedoresClient } from "./proveedores-client";

export default function ProveedoresPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando proveedores...</div>}>
            <ProveedoresData />
        </Suspense>
    );
}

async function ProveedoresData() {
    await connection();

    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const { data: proveedores, error } = await supabase
        .from("proveedores")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("nombre");

    if (error) {
        return <div className="text-danger">Error al cargar datos: {error.message}</div>;
    }

    return <ProveedoresClient initialData={proveedores ?? []} />;
}