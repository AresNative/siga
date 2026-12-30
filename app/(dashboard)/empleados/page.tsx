import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { EmpleadosClient } from "./empleados-client";
import { Skeleton } from "@/components/ui/skeleton";

export default function EmpleadosPage() {
    return (
            <Suspense
                fallback={
                    <div className="space-y-4 p-6">
                        <Skeleton className="h-8 w-48" />
                        <Skeleton className="h-64 w-full rounded-xl" />
                    </div>
                }
            >
                <EmpleadosData />
            </Suspense>
        );
}

async function EmpleadosData() {
    await connection();
    const { tenantId, role } = await requireRole(["owner", "admin"]);

    const supabase = await createClient();
    const { data } = await supabase
        .from("empleados")
        .select("*")
        .eq("tenant_id", tenantId)
        .order("nombre");

    return <EmpleadosClient initialData={data ?? []} role={role} />;
}