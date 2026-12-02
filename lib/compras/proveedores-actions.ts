"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type ProveedorState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const ProveedorSchema = z.object({
  nombre: z.string().trim().min(2, "El nombre es obligatorio"),
  rfc: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .optional()
    .or(z.literal("")),
  telefono: z.string().trim().optional(),
});

const fieldErrorsOf = (err: z.ZodError): Record<string, string> =>
  Object.fromEntries(
    Object.entries(err.flatten().fieldErrors).map(([k, v]) => [
      k,
      Array.isArray(v) ? (v[0] ?? "") : "",
    ]),
  );

export async function createProveedorAction(
  _prev: ProveedorState,
  formData: FormData,
): Promise<ProveedorState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "No hay workspace activo." };

  const parsed = ProveedorSchema.safeParse({
    nombre: formData.get("nombre"),
    rfc: formData.get("rfc"),
    email: formData.get("email"),
    telefono: formData.get("telefono"),
  });

  if (!parsed.success) {
    return { fieldErrors: fieldErrorsOf(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("proveedores").insert({
    tenant_id: tenantId,
    ...parsed.data,
    email: parsed.data.email || null,
    rfc: parsed.data.rfc || null,
    telefono: parsed.data.telefono || null,
  });

  if (error) {
    return { error: "Error al guardar el proveedor: " + error.message };
  }

  revalidatePath("/compras/proveedores");
  return { success: true };
}

export async function deleteProveedorAction(
  id: string,
): Promise<ProveedorState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "No hay workspace activo." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("proveedores")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);

  if (error) {
    return {
      error: "No se pudo eliminar. Es posible que tenga órdenes asociadas.",
    };
  }

  revalidatePath("/compras/proveedores");
  return { success: true };
}
