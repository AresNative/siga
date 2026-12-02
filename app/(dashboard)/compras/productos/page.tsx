import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { ProductosClient } from "./productos-client";

export default function ProductosPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando productos...</div>}>
            <ProductosData />
        </Suspense>
    );
}

async function ProductosData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;
    const supabase = await createClient();
    const { data, error } = await supabase
        .from("productos")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("nombre");
    if (error) return <div className="text-danger">Error: {error.message}</div>;
    return <ProductosClient initialData={data} />;
}