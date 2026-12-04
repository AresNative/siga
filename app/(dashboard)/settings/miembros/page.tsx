import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/auth/require-role";
import { createClient } from "@/lib/supabase/server";
import { MiembrosClient } from "./miembros-client";

export default function MiembrosPage() {
    return (
        <Suspense fallback={<div className="p-6 text-muted">Cargando miembros…</div>}>
            <MiembrosData />
        </Suspense>
    );
}

async function MiembrosData() {
    await connection();
    const { tenantId, role, userId } = await requireRole(["owner", "admin"]);
    const supabase = await createClient();

    const [{ data: memberships }, { data: invitations }] = await Promise.all([
        supabase
            .from("memberships")
            .select("user_id, role, created_at, profiles(full_name, avatar_url)")
            .eq("tenant_id", tenantId),
        supabase
            .from("invitations")
            .select("id, email, role, expires_at, accepted_at")
            .eq("tenant_id", tenantId)
            .is("accepted_at", null)
            .order("expires_at", { ascending: false }),
    ]);

    return (
        <MiembrosClient
            memberships={(memberships ?? []).map((membership) => ({
                ...membership,
                profiles: Array.isArray(membership.profiles)
                    ? membership.profiles[0] ?? { full_name: null, avatar_url: null }
                    : membership.profiles,
            }))}
            invitations={invitations ?? []}
            myRole={role}
            myUserId={userId}
        />
    );
}