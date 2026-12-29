import { Suspense } from "react";
import { connection } from "next/server";
import { getApiContext } from "@/lib/publicidad/context";
import { listConnections } from "@/lib/publicidad/connections";
import { ConexionesClient } from "./conexiones-client";

export default function ConexionesPage() {
    return (
        <Suspense fallback={<p className="text-muted">Cargando…</p>}>
            <ConexionesData />
        </Suspense>
    );
}

async function ConexionesData() {
    await connection();
    const ctx = await getApiContext();
    if (!ctx) return null;

    const connections = await listConnections(ctx.tenantId, ctx.userId, ctx.role);
    return (
        <ConexionesClient connections={connections} canManage={ctx.role !== "member"} />
    );
}