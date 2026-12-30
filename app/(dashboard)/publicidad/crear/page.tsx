import { Suspense } from "react";
import { connection } from "next/server";
import { getApiContext } from "@/lib/publicidad/context";
import { listConnections } from "@/lib/publicidad/connections";
import { CrearClient } from "./crear-client";
import { Skeleton } from "@/components/ui/skeleton";

export default function CrearPage() {
    return (
            <Suspense
                fallback={
                    <div className="space-y-4 p-6">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-64 w-full rounded-xl" />
                    </div>
                }
            >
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