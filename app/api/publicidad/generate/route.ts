import { ImageResponse } from "next/og";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { getApiContext } from "@/lib/publicidad/context";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { templates, type TemplateId } from "@/lib/publicidad/templates";
import { createElement } from "react";

//export const runtime = "nodejs";

const W = 1080;
const H = 1350;
const MAX_BYTES = 4 * 1024 * 1024;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp"];

const fields = z.object({
  title: z.string().trim().min(1).max(40),
  subtitle: z.string().trim().max(90).optional().default(""),
  template: z.enum(Object.keys(templates) as [TemplateId, ...TemplateId[]]),
});

export async function POST(req: NextRequest) {
  const ctx = await getApiContext();
  if (!ctx) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const form = await req.formData();
  const file = form.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Falta la imagen" }, { status: 400 });
  }
  if (!ACCEPTED.includes(file.type)) {
    return NextResponse.json({ error: "Usa JPG, PNG o WebP" }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "La imagen supera 4 MB" }, { status: 400 });
  }

  const parsed = fields.safeParse({
    title: form.get("title"),
    subtitle: form.get("subtitle") ?? "",
    template: form.get("template"),
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  const { title, subtitle, template } = parsed.data;
  const tpl = templates[template];

  const originalBytes = Buffer.from(await file.arrayBuffer());
  const dataUrl = `data:${file.type};base64,${originalBytes.toString("base64")}`;

  const badgeElement = tpl.badge
    ? createElement(
        "div",
        {
          style: {
            display: "flex",
            alignSelf: "flex-start",
            fontSize: 24,
            fontWeight: 800,
            letterSpacing: 2,
            padding: "6px 14px",
            borderRadius: 999,
            backgroundColor: tpl.textFg,
            color: tpl.textBg,
          },
        },
        tpl.badge,
      )
    : null;

  const subtitleElement = subtitle
    ? createElement("div", { style: { fontSize: 30, opacity: 0.9 } }, subtitle)
    : null;

  const og = new ImageResponse(
    createElement(
      "div",
      {
        style: {
          display: "flex",
          flexDirection: "column",
          width: "100%",
          height: "100%",
          backgroundColor: tpl.bg,
          padding: tpl.inset,
        },
      },
      createElement("img", {
        src: dataUrl,
        alt: "",
        style: { width: "100%", flex: 1, objectFit: "cover" },
      }),
      createElement(
        "div",
        {
          style: {
            display: "flex",
            flexDirection: "column",
            gap: 12,
            padding: "34px 40px",
            backgroundColor: tpl.textBg,
            color: tpl.textFg,
          },
        },
        badgeElement,
        createElement(
          "div",
          { style: { fontSize: 64, fontWeight: 800, lineHeight: 1.05 } },
          title,
        ),
        subtitleElement,
      ),
    ),
    { width: W, height: H },
  );

  const png = Buffer.from(await og.arrayBuffer());
  const jpg = await sharp(png).jpeg({ quality: 90, mozjpeg: true }).toBuffer();

  const id = crypto.randomUUID();
  const originalPath = `${ctx.tenantId}/${ctx.userId}/${id}-src`;
  const generatedPath = `${ctx.tenantId}/${ctx.userId}/${id}.jpg`;

  const admin = supabaseAdmin();

  const originalUpload = await admin.storage
    .from("publicidad-originals")
    .upload(originalPath, originalBytes, { contentType: file.type });

  const generatedUpload = await admin.storage
    .from("publicidad-generated")
    .upload(generatedPath, jpg, { contentType: "image/jpeg" });

  if (generatedUpload.error) {
    return NextResponse.json(
      { error: `No se pudo guardar: ${generatedUpload.error.message}` },
      { status: 500 },
    );
  }

  const { data: row, error: insertError } = await admin
    .from("generated_images")
    .insert({
      tenant_id: ctx.tenantId,
      user_id: ctx.userId,
      template_key: template,
      title,
      subtitle,
      original_path: originalUpload.error ? null : originalPath,
      generated_path: generatedPath,
      width: W,
      height: H,
    })
    .select("id")
    .single();

  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  const { data: signed } = await admin.storage
    .from("publicidad-generated")
    .createSignedUrl(generatedPath, 3600);

  return NextResponse.json({
    imageId: row.id,
    url: signed?.signedUrl,
    width: W,
    height: H,
  });
}