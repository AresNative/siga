import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import type { Reunion } from "@/lib/reuniones/types";
import { connection } from "next/server";
import { ReunionesClient } from "./reuniones-client";

const COLS = "id,titulo,descripcion,inicio,fin,tipo,enlace,asistentes";
const DAY = 86_400_000;

// "YYYY-MM-DD" → lunes de esa semana (cálculo en UTC para no desfasar)
function mondayOf(s?: string) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
    const base = m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) : Date.now();
    const d = new Date(base);
    const dow = (d.getUTCDay() + 6) % 7; // lunes = 0
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - dow));
}

export default async function ReunionesPage({
    searchParams,
}: {
    searchParams: Promise<{ d?: string }>;
    }) {
    await connection();

    const { d } = await searchParams;
    const { tenantId } = await getSession();
    const monday = mondayOf(d);
    const weekStart = monday.toISOString().slice(0, 10);
    const selected = /^\d{4}-\d{2}-\d{2}$/.test(d ?? "") ? d! : weekStart;

    const supabase = await createClient();
    const [semana, proximas] = await Promise.all([
        supabase
            .from("reuniones")
            .select(COLS)
            .eq("tenant_id", tenantId)
            // ±1 día de margen para cubrir zonas horarias del navegador
            .gte("inicio", new Date(+monday - DAY).toISOString())
            .lt("inicio", new Date(+monday + 8 * DAY).toISOString())
            .order("inicio"),
        supabase
            .from("reuniones")
            .select(COLS)
            .eq("tenant_id", tenantId)
            .gte("fin", new Date().toISOString())
            .order("inicio")
            .limit(5),
    ]);

    return (
        <ReunionesClient
            weekStart={weekStart}
            selected={selected}
            reuniones={(semana.data ?? []) as Reunion[]}
            proximas={(proximas.data ?? []) as Reunion[]}
        />
    );
}