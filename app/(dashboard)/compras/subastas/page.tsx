import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { SubastasClient } from "./subastas-client";

export default function SubastasPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando subastas...</div>}>
            <SubastasData />
        </Suspense>
    );
}

async function SubastasData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("subastas")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("cierra_en", { ascending: true });
    if (error) return <div className="text-danger">Error: {error.message}</div>;
    return <SubastasClient initialData={data ?? []} />;
}