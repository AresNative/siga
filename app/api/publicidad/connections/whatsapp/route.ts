import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiContext } from "@/lib/publicidad/context";
import { upsertConnection } from "@/lib/publicidad/connections";
import { metaEnv } from "@/lib/publicidad/env";



const body = z.object({
  phoneNumberId: z.string().min(1),
  wabaId: z.string().optional(),
  token: z.string().min(10),
});

export async function POST(req: NextRequest) {
  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (ctx.role === "member") {
    return NextResponse.json(
      { error: "Solo owner/admin pueden conectar" },
      { status: 403 },
    );
  }

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { phoneNumberId, wabaId, token } = parsed.data;
  const e = metaEnv();

  // Verifica token + phone_number_id antes de guardar nada.
  const verify = await fetch(
    `https://graph.facebook.com/${e.META_GRAPH_VERSION}/${phoneNumberId}?fields=display_phone_number,verified_name&access_token=${encodeURIComponent(token)}`,
  );
  const info = await verify.json().catch(() => null);

  if (!verify.ok) {
    return NextResponse.json(
      { error: info?.error?.message ?? "Token o phone_number_id inválidos" },
      { status: 400 },
    );
  }

  const name =
    (info?.display_phone_number as string | undefined) ??
    (info?.verified_name as string | undefined) ??
    phoneNumberId;

  await upsertConnection({
    tenantId: ctx.tenantId,
    userId: ctx.userId,
    platform: "whatsapp",
    externalAccountId: phoneNumberId,
    parentId: wabaId,
    name,
    token,
    metadata: { verified_name: info?.verified_name ?? null },
  });

  return NextResponse.json({ ok: true });
}
