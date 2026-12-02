"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

const SubastaSchema = z.object({
  titulo: z.string().trim().min(2),
  descripcion: z.string().optional(),
  precio_base: z.coerce.number().min(0.01),
  cierra_en: z.string(),
});

export type SubastaState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

export async function createSubastaAction(
  _prev: SubastaState,
  formData: FormData,
): Promise<SubastaState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };

  const parsed = SubastaSchema.safeParse({
    titulo: formData.get("titulo"),
    descripcion: formData.get("descripcion"),
    precio_base: formData.get("precio_base"),
    cierra_en: formData.get("cierra_en"),
  });
  if (!parsed.success) {
    return {
      fieldErrors: Object.fromEntries(
        Object.entries(parsed.error.flatten().fieldErrors).map(([k, v]) => [
          k,
          v?.[0] ?? "",
        ]),
      ),
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("subastas").insert({
    tenant_id: tenantId,
    titulo: parsed.data.titulo,
    descripcion: parsed.data.descripcion || null,
    precio_base: parsed.data.precio_base,
    cierra_en: new Date(parsed.data.cierra_en).toISOString(),
  });
  if (error) return { error: error.message };

  revalidatePath("/compras/subastas");
  return { success: true };
}

export async function pujarAction(
  subastaId: string,
  monto: number,
): Promise<SubastaState> {
  const { tenantId, user } = await getSession();
  if (!tenantId || !user) return { error: "Sin sesión." };
  if (monto <= 0) return { error: "Monto inválido." };

  const supabase = await createClient();
  const { data: subasta } = await supabase
    .from("subastas")
    .select("precio_base, mejor_puja, cierra_en, estado")
    .eq("id", subastaId)
    .single();

  if (!subasta) return { error: "Subasta no encontrada." };
  if (subasta.estado !== "abierta")
    return { error: "La subasta está cerrada." };
  if (new Date(subasta.cierra_en) < new Date())
    return { error: "La subasta ya expiró." };

  const minPuja = subasta.mejor_puja ?? subasta.precio_base;
  if (monto <= Number(minPuja))
    return { error: `Tu puja debe superar ${Number(minPuja).toFixed(2)}.` };

  // Insertar la puja
  const { error: pujaError } = await supabase.from("pujas").insert({
    tenant_id: tenantId,
    subasta_id: subastaId,
    usuario_id: user.id,
    monto,
  });
  if (pujaError) return { error: pujaError.message };

  // Actualizar mejor puja
  const { error: updError } = await supabase
    .from("subastas")
    .update({ mejor_puja: monto, mejor_postor: user.id })
    .eq("id", subastaId);
  if (updError) return { error: updError.message };

  revalidatePath("/compras/subastas");
  return { success: true };
}
