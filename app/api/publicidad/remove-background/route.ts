// app/api/publicidad/remove-background/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getApiContext } from "@/lib/publicidad/context";
import { removeBackground } from "@imgly/background-removal";
import { z } from "zod";

// Validar el cuerpo de la petición
const bodySchema = z
  .object({
    // La imagen puede venir como data URL o como URL pública
    imageUrl: z.string().url().optional(),
    imageBase64: z.string().optional(),
  })
  .refine((data) => data.imageUrl || data.imageBase64, {
    message: "Se requiere 'imageUrl' o 'imageBase64'",
  });

export async function POST(req: NextRequest) {
  // 1. Autenticación
  const ctx = await getApiContext();
  if (!ctx) {
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  }

  // 2. Validar payload
  const body = await req.json().catch(() => null);
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
  }

  try {
    // 3. Determinar la fuente de la imagen
    const imageSource = parsed.data.imageBase64 || parsed.data.imageUrl!;

    // 4. Llamar a la librería de remoción de fondo (modelo 'medium' es un buen balance)
    const blob = await removeBackground(imageSource, {
      model: "isnet", // 'small' es más rápido, 'large' es más preciso
      output: { format: "image/png", quality: 1 },
      progress: (key, current, total) => {
        // Opcional: loggear el progreso
        console.log(`Procesando ${key}: ${current}/${total}`);
      },
    });

    // 5. Convertir el resultado a un formato que podamos enviar
    const arrayBuffer = await blob.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    // 6. Devolver la imagen como Data URL para que el cliente la use directamente
    return NextResponse.json({
      ok: true,
      imageDataUrl: `data:image/png;base64,${base64}`,
    });
  } catch (error) {
    console.error("Error al quitar el fondo:", error);
    return NextResponse.json(
      { error: "No se pudo procesar la imagen" },
      { status: 500 },
    );
  }
}
