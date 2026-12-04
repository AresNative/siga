import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { ClientesClient } from "./clientes-client";

export default function ClientesPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando clientes…</div>}>
            <ClientesData />
        </Suspense>
    );
}

async function ClientesData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const { data } = await supabase
        .from("clientes")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("nombre");

    return <ClientesClient initialData={data ?? []} />;
}