import { Suspense } from "react";
import { connection } from "next/server";
import { getApiContext } from "@/lib/publicidad/context";
import { listConnections } from "@/lib/publicidad/connections";
import { CrearClient } from "./crear-client";

export default function CrearPage() {
    return (
        <Suspense fallback={<p className="text-muted">Cargando…</p>}>
            <CrearData />
        </Suspense>
    );
}

async function CrearData() {
    await connection();
    const ctx = await getApiContext();
    if (!ctx) return null;

    const connections = await listConnections(ctx.tenantId, ctx.userId, ctx.role);
    return <CrearClient connections={connections} />;
}