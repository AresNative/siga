import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { OrgForm } from "./org-form";

export default function OrgPage() {
    return (
        <Suspense fallback={<div className="p-6 text-muted">Cargando organización…</div>}>
            <OrgData />
        </Suspense>
    );
}

async function OrgData() {
    await connection();
    const { tenantId } = await requireRole(["owner", "admin"]);
    const supabase = await createClient();
    const { data } = await supabase
        .from("tenants")
        .select("id, name, slug, plan, created_at")
        .eq("id", tenantId)
        .single();

    if (!data) return null;
    return <OrgForm tenant={data} />;
}