import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { PosClient } from "./pos-client";

export default function NuevaVentaPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando POS…</div>}>
            <PosData />
        </Suspense>
    );
}

async function PosData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const [{ data: productos }, { data: clientes }] = await Promise.all([
        supabase
            .from("productos")
            .select("id, sku, nombre, precio, stock")
            .eq("tenant_id", tenantId)
            .order("nombre"),
        supabase
            .from("clientes")
            .select("id, nombre")
            .eq("tenant_id", tenantId)
            .order("nombre"),
    ]);

    return (
        <PosClient
            productos={productos ?? []}
            clientes={clientes ?? []}
        />
    );
}