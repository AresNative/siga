import { Suspense } from "react";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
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
    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const connections = await listConnections(tenantId);
    return <CrearClient connections={connections} />;
}