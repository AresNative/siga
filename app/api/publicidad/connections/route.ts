import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiContext } from "@/lib/publicidad/context";
import { listConnections } from "@/lib/publicidad/connections";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function GET() {
  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  return NextResponse.json({
    connections: await listConnections(ctx.tenantId, ctx.userId, ctx.role),
  });
}

const revokeSchema = z.object({ id: z.string().uuid() });

export async function DELETE(req: NextRequest) {
  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (ctx.role === "member") {
    return NextResponse.json(
      { error: "Solo owner/admin pueden revocar" },
      { status: 403 },
    );
  }

  const parsed = revokeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { error } = await supabaseAdmin()
    .from("social_connections")
    .delete()
    .eq("id", parsed.data.id)
    .eq("tenant_id", ctx.tenantId);

  if (error)
    return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
