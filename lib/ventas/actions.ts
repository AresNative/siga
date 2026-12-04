"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type ClienteState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const ClienteSchema = z.object({
  nombre: z.string().trim().min(2, "Nombre obligatorio"),
  rfc: z.string().trim().optional(),
  email: z
    .string()
    .trim()
    .email("Correo inválido")
    .optional()
    .or(z.literal("")),
  telefono: z.string().trim().optional(),
  direccion: z.string().trim().optional(),
});

const fieldErrorsOf = (err: z.ZodError) =>
  Object.fromEntries(
    Object.entries(
      err.flatten().fieldErrors as Record<string, string[] | undefined>,
    ).map(([k, v]) => [
      k,
      v?.[0] ?? "",
    ]),
  );

export async function createClienteAction(
  _prev: ClienteState,
  formData: FormData,
): Promise<ClienteState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };

  const parsed = ClienteSchema.safeParse({
    nombre: formData.get("nombre"),
    rfc: formData.get("rfc"),
    email: formData.get("email"),
    telefono: formData.get("telefono"),
    direccion: formData.get("direccion"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.from("clientes").insert({
    tenant_id: tenantId,
    nombre: parsed.data.nombre,
    rfc: parsed.data.rfc || null,
    email: parsed.data.email || null,
    telefono: parsed.data.telefono || null,
    direccion: parsed.data.direccion || null,
  });
  if (error) return { error: error.message };

  revalidatePath("/ventas/clientes");
  return { success: true };
}

export async function deleteClienteAction(id: string): Promise<ClienteState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("clientes")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error)
    return { error: "No se pudo eliminar. Puede tener ventas asociadas." };
  revalidatePath("/ventas/clientes");
  return { success: true };
}

/* ────────────────────────────── VENTAS ────────────────────────────── */

export type VentaState = {
  error?: string;
  success?: boolean;
  ventaId?: string;
};

const VentaSchema = z.object({
  cliente_id: z.string().uuid().nullable(),
  metodo_pago: z.enum(["efectivo", "tarjeta", "transferencia", "credito"]),
  items: z
    .array(
      z.object({
        producto_id: z.string().uuid(),
        cantidad: z.number().int().positive(),
      }),
    )
    .min(1, "Agrega al menos un producto"),
});

export async function registrarVentaAction(
  payload: unknown,
): Promise<VentaState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace." };

  const parsed = VentaSchema.safeParse(payload);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos" };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("registrar_venta", {
    p_tenant_id: tenantId,
    p_cliente_id: parsed.data.cliente_id,
    p_metodo_pago: parsed.data.metodo_pago,
    p_items: parsed.data.items,
    p_impuestos_porcentaje: 16,
  });

  if (error) return { error: error.message };

  revalidatePath("/ventas/historial");
  revalidatePath("/compras/productos");
  revalidatePath("/dashboard");
  return { success: true, ventaId: data as string };
}

export async function cancelarVentaAction(id: string): Promise<VentaState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancelar_venta", { p_venta_id: id });
  if (error) return { error: error.message };
  revalidatePath("/ventas/historial");
  revalidatePath("/compras/productos");
  return { success: true };
}
