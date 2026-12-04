"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/require-role";

export type EmpleadoState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const EmpleadoSchema = z.object({
  numero_empleado: z.string().trim().min(1, "Número obligatorio"),
  nombre: z.string().trim().min(2, "Nombre obligatorio"),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .optional()
    .or(z.literal("")),
  telefono: z.string().trim().optional(),
  puesto: z.string().trim().optional(),
  departamento: z.string().trim().optional(),
  sueldo_diario: z.coerce.number().min(0).default(0),
  fecha_ingreso: z.string().optional(),
});

const fieldErrorsOf = (err: z.ZodError) =>
  Object.fromEntries(
    (Object.entries(err.flatten().fieldErrors) as [
      string,
      string[] | undefined,
    ][]).map(([k, v]) => [
      k,
      v?.[0] ?? "",
    ]),
  );

export async function createEmpleadoAction(
  _prev: EmpleadoState,
  formData: FormData,
): Promise<EmpleadoState> {
  const { tenantId } = await requireRole(["owner", "admin"]);
  const parsed = EmpleadoSchema.safeParse({
    numero_empleado: formData.get("numero_empleado"),
    nombre: formData.get("nombre"),
    email: formData.get("email"),
    telefono: formData.get("telefono"),
    puesto: formData.get("puesto"),
    departamento: formData.get("departamento"),
    sueldo_diario: formData.get("sueldo_diario"),
    fecha_ingreso: formData.get("fecha_ingreso"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.from("empleados").insert({
    tenant_id: tenantId,
    ...parsed.data,
    email: parsed.data.email || null,
    telefono: parsed.data.telefono || null,
    puesto: parsed.data.puesto || null,
    departamento: parsed.data.departamento || null,
    fecha_ingreso: parsed.data.fecha_ingreso || null,
  });

  if (error) {
    if (error.code === "23505")
      return { error: "El número de empleado ya existe." };
    return { error: error.message };
  }

  revalidatePath("/empleados");
  return { success: true };
}

export async function toggleEmpleadoActivoAction(
  id: string,
  activo: boolean,
): Promise<EmpleadoState> {
  const { tenantId } = await requireRole(["owner", "admin"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("empleados")
    .update({ activo })
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error) return { error: error.message };
  revalidatePath("/empleados");
  return { success: true };
}

export async function deleteEmpleadoAction(id: string): Promise<EmpleadoState> {
  const { tenantId } = await requireRole(["owner", "admin"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("empleados")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error) return { error: error.message };
  revalidatePath("/empleados");
  return { success: true };
}
