import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { EmpleadosClient } from "./empleados-client";

export default function EmpleadosPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando empleados…</div>}>
            <EmpleadosData />
        </Suspense>
    );
}

async function EmpleadosData() {
    await connection();
    const { tenantId, role } = await requireRole(["owner", "admin"]);

    const supabase = await createClient();
    const { data } = await supabase
        .from("empleados")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("nombre");

    return <EmpleadosClient initialData={data ?? []} role={role} />;
}