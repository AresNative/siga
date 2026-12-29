// conexiones/page.tsx
import { Suspense } from "react";
import { connection } from "next/server";
import { getSession } from "@/lib/auth/session";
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
    const { tenantId, role } = await getSession();
    if (!tenantId || !role) return null;

    const connections = await listConnections(tenantId);
    return <ConexionesClient connections={connections} canManage={role !== "member"} />;
}