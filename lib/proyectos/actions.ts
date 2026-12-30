"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";
import type { EstadoTarea, Prioridad, EstadoSprint } from "./types";

export type ActionState = { error?: string; success?: boolean };

// ─── Proyectos ───────────────────────────────────────────────
const ProyectoSchema = z.object({
  id: z.string().uuid().optional(),
  nombre: z.string().trim().min(2),
  descripcion: z.string().trim().optional(),
  estado: z.enum(["activo", "pausado", "completado"]).default("activo"),
});

export async function saveProyectoAction(
  payload: unknown,
): Promise<ActionState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };

  const parsed = ProyectoSchema.safeParse(payload);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { id, ...data } = parsed.data;
  const supabase = await createClient();

  const { error } = id
    ? await supabase
        .from("proyectos")
        .update(data)
        .eq("id", id)
        .eq("tenant_id", tenantId)
    : await supabase.from("proyectos").insert({ ...data, tenant_id: tenantId });

  if (error) return { error: error.message };
  revalidatePath("/proyectos");
  return { success: true };
}

// ─── Sprints ────────────────────────────────────────────────
const SprintSchema = z.object({
  id: z.string().uuid().optional(),
  proyecto_id: z.string().uuid(),
  nombre: z.string().trim().min(2),
  objetivo: z.string().trim().optional(),
  fecha_inicio: z.string().date().optional().or(z.literal("")),
  fecha_fin: z.string().date().optional().or(z.literal("")),
  estado: z
    .enum(["planificado", "activo", "completado"])
    .default("planificado"),
});

export async function saveSprintAction(payload: unknown): Promise<ActionState> {
  const parsed = SprintSchema.safeParse(payload);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { id, ...data } = parsed.data;
  const supabase = await createClient();

  const row = {
    ...data,
    fecha_inicio: data.fecha_inicio || null,
    fecha_fin: data.fecha_fin || null,
  };

  const { error } = id
    ? await supabase.from("sprints").update(row).eq("id", id)
    : await supabase.from("sprints").insert(row);

  if (error) return { error: error.message };
  revalidatePath(`/proyectos/${data.proyecto_id}`);
  return { success: true };
}

// ─── Tareas ─────────────────────────────────────────────────
const TareaSchema = z.object({
  id: z.string().uuid().optional(),
  proyecto_id: z.string().uuid(),
  sprint_id: z.string().uuid().nullable().optional(),
  titulo: z.string().trim().min(2),
  descripcion: z.string().trim().optional(),
  estado: z
    .enum(["backlog", "todo", "in_progress", "review", "done"])
    .default("backlog"),
  prioridad: z.enum(["baja", "media", "alta", "urgente"]).default("media"),
  story_points: z.number().int().min(0).default(0),
  asignado_a: z.string().uuid().nullable().optional(),
  posicion: z.number().optional(),
});

export async function saveTareaAction(payload: unknown): Promise<ActionState> {
  const parsed = TareaSchema.safeParse(payload);
  if (!parsed.success)
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };

  const { id, ...data } = parsed.data;
  const supabase = await createClient();

  // Si es nueva y no tiene posición, colócala al final del estado
  if (!id && data.posicion === undefined) {
    const { data: last } = await supabase
      .from("tareas")
      .select("posicion")
      .eq("proyecto_id", data.proyecto_id)
      .eq("estado", data.estado)
      .order("posicion", { ascending: false })
      .limit(1)
      .single();
    data.posicion = (last?.posicion ?? 0) + 1;
  }

  const { error } = id
    ? await supabase.from("tareas").update(data).eq("id", id)
    : await supabase.from("tareas").insert(data);

  if (error) return { error: error.message };
  revalidatePath(`/proyectos/${data.proyecto_id}`);
  return { success: true };
}

/** Mueve una tarea a otro estado y actualiza su posición (drag & drop). */
export async function moveTareaAction(
  tareaId: string,
  nuevoEstado: EstadoTarea,
  nuevaPosicion: number,
  proyectoId: string,
): Promise<ActionState> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("tareas")
    .update({ estado: nuevoEstado, posicion: nuevaPosicion })
    .eq("id", tareaId);

  if (error) return { error: error.message };
  revalidatePath(`/proyectos/${proyectoId}`);
  return { success: true };
}
