import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export default function HistorialPage() {
    return (
        <Suspense fallback={<p className="text-muted">Cargando…</p>}>
            <HistorialData />
        </Suspense>
    );
}

async function HistorialData() {
    await connection();
    const { tenantId } = await getSession();
    if (!tenantId) return null;

    const supabase = await createClient();
    const { data } = await supabase
        .from("publications")
        .select("id, platform, status, caption, external_id, error, created_at")
        .eq("tenant_id", tenantId)
        .order("created_at", { ascending: false })
        .limit(50);

    return (
        <div className="space-y-3">
            <h2 className="text-lg font-semibold">Últimas publicaciones</h2>

            <ul className="divide-y rounded-xl border border-border bg-card">
                {(data ?? []).map((p) => (
                    <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 p-3 text-sm">
                        <span className="font-medium capitalize">{p.platform}</span>
                        <span className={p.status === "success" ? "text-success" : "text-danger"}>
                            {p.status}
                        </span>
                        <span className="max-w-md truncate text-muted">{p.caption ?? "—"}</span>
                        <time className="text-xs text-muted">
                            {new Date(p.created_at).toLocaleString()}
                        </time>
                        {p.error ? <span className="w-full text-xs text-danger">{p.error}</span> : null}
                    </li>
                ))}
            </ul>
        </div>
    );
}