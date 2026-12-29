import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { getApiContext } from "@/lib/publicidad/context";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { TEMPLATES } from "@/lib/publicidad/templates";
import type {
  FeatureItem,
  TemplateData,
} from "@/lib/publicidad/templates/types";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

const payloadSchema = z.object({
  texts: z.record(z.string(), z.string()).default({}),
  features: z
    .array(
      z.object({
        icon: z.string().default("check"),
        title: z.string().max(40).default(""),
        description: z.string().max(120).default(""),
      }),
    )
    .default([]),
});

export async function POST(req: NextRequest) {
  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const form = await req.formData();
  const templateId = String(form.get("template") ?? "");
  const tpl = TEMPLATES[templateId];
  if (!tpl)
    return NextResponse.json({ error: "Plantilla inválida" }, { status: 400 });

  const parsedPayload = payloadSchema.safeParse(
    JSON.parse(String(form.get("payload") ?? "{}")),
  );
  if (!parsedPayload.success) {
    return NextResponse.json({ error: "Payload inválido" }, { status: 400 });
  }

  // Validar campos required de la plantilla
  const missing: string[] = [];
  for (const f of tpl.fields) {
    if (
      f.type === "image" &&
      f.required &&
      !(form.get(`file_${f.key}`) instanceof File)
    ) {
      missing.push(f.label);
    }
    if ((f.type === "text" || f.type === "textarea") && f.required) {
      const v = parsedPayload.data.texts[f.key]?.trim();
      if (!v) missing.push(f.label);
    }
  }
  if (missing.length) {
    return NextResponse.json(
      { error: `Faltan: ${missing.join(", ")}` },
      { status: 400 },
    );
  }

  // Preparar mapas de data URLs
  const images: Record<string, string> = {};
  const jobId = crypto.randomUUID();
  const admin = supabaseAdmin();

  for (const f of tpl.fields) {
    if (f.type !== "image") continue;
    const file = form.get(`file_${f.key}`);
    if (!(file instanceof File)) continue;
    if (!ACCEPTED.includes(file.type)) {
      return NextResponse.json(
        { error: `${f.label}: formato no permitido` },
        { status: 400 },
      );
    }
    if (file.size > (f.maxBytes ?? MAX_IMAGE_BYTES)) {
      return NextResponse.json(
        { error: `${f.label}: archivo demasiado grande` },
        { status: 400 },
      );
    }
    const buf = Buffer.from(await file.arrayBuffer());
    images[f.key] = `data:${file.type};base64,${buf.toString("base64")}`;

    // Guardar original (opcional, para auditoría/edición posterior)
    await admin.storage
      .from("publicidad-originals")
      .upload(`${ctx.tenantId}/${ctx.userId}/${jobId}/${f.key}`, buf, {
        contentType: file.type,
        upsert: true,
      });
  }

  // Fondo opcional desde /public/publicidad/bg/
  const data: TemplateData = {
    images,
    texts: parsedPayload.data.texts,
    features: parsedPayload.data.features as FeatureItem[],
    assetBase: "/publicidad/bg",
  };

  // Render
  const og = new ImageResponse(tpl.render(data), {
    width: tpl.width,
    height: tpl.height,
  });

  const png = Buffer.from(await og.arrayBuffer());
  const jpg = await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toBuffer();

  const generatedPath = `${ctx.tenantId}/${ctx.userId}/${jobId}/output.jpg`;
  const { error: upErr } = await admin.storage
    .from("publicidad-generated")
    .upload(generatedPath, jpg, { contentType: "image/jpeg" });
  if (upErr) {
    return NextResponse.json(
      { error: `No se pudo guardar: ${upErr.message}` },
      { status: 500 },
    );
  }

  const title =
    parsedPayload.data.texts.productName ||
    parsedPayload.data.texts.productTitle ||
    parsedPayload.data.texts.slogan ||
    tpl.name;

  const { data: row, error: insErr } = await admin
    .from("generated_images")
    .insert({
      tenant_id: ctx.tenantId,
      user_id: ctx.userId,
      template_key: tpl.id,
      title: title.slice(0, 80),
      subtitle: parsedPayload.data.texts.price ?? null,
      original_path: null,
      generated_path: generatedPath,
      width: tpl.width,
      height: tpl.height,
      meta: {
        template_id: tpl.id,
        texts: parsedPayload.data.texts,
        features: parsedPayload.data.features,
      },
    })
    .select("id")
    .single();

  if (insErr)
    return NextResponse.json({ error: insErr.message }, { status: 500 });

  const { data: signed } = await admin.storage
    .from("publicidad-generated")
    .createSignedUrl(generatedPath, 3600);

  return NextResponse.json({
    imageId: row.id,
    url: signed?.signedUrl,
    width: tpl.width,
    height: tpl.height,
  });
}
