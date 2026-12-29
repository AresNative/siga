import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getApiContext } from "@/lib/publicidad/context";
import {
  resolveConnection,
  getConnectionToken,
  markNeedsReauth,
} from "@/lib/publicidad/connections";
import {
  publishFacebook,
  publishInstagram,
  publishWhatsApp,
} from "@/lib/publicidad/meta";
import { supabaseAdmin } from "@/lib/supabase/admin";

//export const runtime = "nodejs";

const body = z.object({
  imageId: z.string().uuid(),
  platform: z.enum(["facebook", "instagram", "whatsapp"]),
  connectionId: z.string().uuid().optional(),
  caption: z.string().max(1000).optional().default(""),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { imageId, platform, connectionId, caption, phone } = parsed.data;
  const admin = supabaseAdmin();

  const { data: image } = await admin
    .from("generated_images")
    .select("id, generated_path")
    .eq("id", imageId)
    .eq("tenant_id", ctx.tenantId)
    .maybeSingle();

  if (!image) {
    return NextResponse.json(
      { error: "Imagen no encontrada" },
      { status: 404 },
    );
  }

  const connection = await resolveConnection(
    ctx.tenantId,
    platform,
    connectionId,
  );
  if (!connection) {
    return NextResponse.json(
      {
        error: `No hay una cuenta de ${platform} conectada. Ve a /publicidad/conexiones.`,
      },
      { status: 409 },
    );
  }

  if (platform === "whatsapp" && !phone) {
    return NextResponse.json(
      { error: "Indica el teléfono destino (con lada de país)" },
      { status: 400 },
    );
  }

  const token = await getConnectionToken(connection.id);

  const { data: blob, error: downloadError } = await admin.storage
    .from("publicidad-generated")
    .download(image.generated_path);

  if (downloadError || !blob) {
    return NextResponse.json(
      { error: "No se encontró el archivo" },
      { status: 404 },
    );
  }

  const bytes = Buffer.from(await blob.arrayBuffer());

  try {
    let externalId: string | undefined;

    if (platform === "facebook") {
      externalId = (
        await publishFacebook(
          connection.external_account_id,
          token,
          bytes,
          caption,
        )
      ).id;
    } else if (platform === "instagram") {
      // Instagram exige una URL pública: usamos una firmada de corta vida.
      const { data: signed } = await admin.storage
        .from("publicidad-generated")
        .createSignedUrl(image.generated_path, 3600);

      if (!signed?.signedUrl) {
        throw new Error("No se pudo firmar la URL de la imagen");
      }

      externalId = (
        await publishInstagram(
          connection.external_account_id,
          token,
          signed.signedUrl,
          caption,
        )
      ).id;
    } else {
      externalId = (
        await publishWhatsApp(
          connection.external_account_id,
          token,
          bytes,
          phone!.replace(/\D/g, ""),
          caption,
        )
      ).id;
    }

    await admin.from("publications").insert({
      tenant_id: ctx.tenantId,
      user_id: ctx.userId,
      image_id: image.id,
      connection_id: connection.id,
      platform,
      caption,
      phone: phone ?? null,
      status: "success",
      external_id: externalId ?? null,
    });

    return NextResponse.json({ ok: true, platform, externalId });
  } catch (err) {
    const e = err as Error & { metaCode?: number };

    await admin.from("publications").insert({
      tenant_id: ctx.tenantId,
      user_id: ctx.userId,
      image_id: image.id,
      connection_id: connection.id,
      platform,
      caption,
      phone: phone ?? null,
      status: "failed",
      error: e.message,
    });

    // Token inválido/revocado → pedir reconexión al tenant
    if (e.metaCode === 190 || e.metaCode === 102) {
      await markNeedsReauth(connection.id);
    }

    return NextResponse.json({ error: e.message }, { status: 502 });
  }
}
