import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { OrdenesClient } from "./ordenes-client";

export default function OrdenesPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando órdenes...</div>}>
            <OrdenesData />
        </Suspense>
    );
}

async function OrdenesData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const [{ data: ordenes }, { data: proveedores }, { data: productos }] = await Promise.all([
        supabase.from("ordenes_compra").select("*, proveedores(nombre)").eq("tenant_id", tenantId).order("created_at", { ascending: false }),
        supabase.from("proveedores").select("id, nombre").eq("tenant_id", tenantId).order("nombre"),
        supabase.from("productos").select("id, sku, nombre, costo").eq("tenant_id", tenantId).order("nombre"),
    ]);

    return (
        <OrdenesClient
            ordenes={ordenes ?? []}
            proveedores={proveedores ?? []}
            productos={productos ?? []}
        />
    );
}