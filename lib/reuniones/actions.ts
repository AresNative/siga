"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type ReunionState = { error?: string; success?: boolean };

const Schema = z
  .object({
    id: z.string().uuid().optional(),
    titulo: z.string().trim().min(2, "Título obligatorio"),
    descripcion: z.string().trim().optional(),
    inicio: z.string().datetime(),
    fin: z.string().datetime(),
    tipo: z.enum(["interna", "cliente", "proveedor", "seguimiento"]),
    enlace: z
      .string()
      .trim()
      .url("Enlace inválido")
      .optional()
      .or(z.literal("")),
    asistentes: z.array(z.string().trim().min(1)).max(30),
  })
  .refine((d) => new Date(d.fin) > new Date(d.inicio), {
    message: "La hora de fin debe ser posterior al inicio",
    path: ["fin"],
  });

export async function saveReunionAction(
  payload: unknown,
): Promise<ReunionState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };

  const parsed = Schema.safeParse(payload);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { id, ...d } = parsed.data;
  const row = {
    titulo: d.titulo,
    descripcion: d.descripcion || null,
    inicio: d.inicio,
    fin: d.fin,
    tipo: d.tipo,
    enlace: d.enlace || null,
    asistentes: d.asistentes,
  };

  const supabase = await createClient();
  const { error } = id
    ? await supabase
        .from("reuniones")
        .update(row)
        .eq("id", id)
        .eq("tenant_id", tenantId)
    : await supabase.from("reuniones").insert({ ...row, tenant_id: tenantId });

  if (error) return { error: error.message };
  revalidatePath("/reuniones");
  return { success: true };
}

export async function deleteReunionAction(id: string): Promise<ReunionState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("reuniones")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error) return { error: "No se pudo eliminar." };
  revalidatePath("/reuniones");
  return { success: true };
}
