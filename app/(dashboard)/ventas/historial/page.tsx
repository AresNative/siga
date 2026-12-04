import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import { HistorialClient } from "./historial-client";

export default function HistorialPage() {
    return (
        <Suspense fallback={<div className="p-8 text-center text-muted">Cargando historial…</div>}>
            <HistorialData />
        </Suspense>
    );
}

async function HistorialData() {
    await connection();
    const { tenantId, role } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const hoy = new Date();
    const inicioMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString();

    const [{ data: ventas }, { data: ventasMes }] = await Promise.all([
        supabase
            .from("ventas")
            .select("id, folio, total, metodo_pago, estatus, created_at, clientes(nombre)")
            .eq("tenant_id", tenantId)
            .order("created_at", { ascending: false })
            .limit(100),
        supabase
            .from("ventas")
            .select("total")
            .eq("tenant_id", tenantId)
            .eq("estatus", "completada")
            .gte("created_at", inicioMes),
    ]);

    const totalMes = (ventasMes ?? []).reduce((acc, v) => acc + Number(v.total), 0);
    const countMes = ventasMes?.length ?? 0;

    return (
        <HistorialClient
            ventas={(ventas ?? []).map((venta) => ({
                ...venta,
                clientes: Array.isArray(venta.clientes)
                    ? venta.clientes[0] ?? { nombre: "" }
                    : venta.clientes,
            }))}
            totalMes={totalMes}
            countMes={countMes}
            canCancel={role === "owner" || role === "admin"}
        />
    );
}