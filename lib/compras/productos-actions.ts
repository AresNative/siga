"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type ProductoState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const ProductoSchema = z.object({
  sku: z.string().trim().min(1, "SKU obligatorio"),
  nombre: z.string().trim().min(2, "Nombre obligatorio"),
  precio: z.coerce.number().min(0, "Precio inválido"),
  costo: z.coerce.number().min(0, "Costo inválido"),
  stock: z.coerce.number().int().min(0, "Stock inválido"),
});

const fieldErrorsOf = (err: z.ZodError) =>
  Object.fromEntries(
    Object.entries(err.flatten().fieldErrors as Record<string, string[] | undefined>).map(([k, v]) => [
      k,
      v?.[0] ?? "",
    ]),
  );

export async function createProductoAction(
  _prev: ProductoState,
  formData: FormData,
): Promise<ProductoState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace activo." };

  const parsed = ProductoSchema.safeParse({
    sku: formData.get("sku"),
    nombre: formData.get("nombre"),
    precio: formData.get("precio"),
    costo: formData.get("costo"),
    stock: formData.get("stock"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.from("productos").insert({
    tenant_id: tenantId,
    ...parsed.data,
  });
  if (error) return { error: error.message };

  revalidatePath("/compras/productos");
  return { success: true };
}

export async function deleteProductoAction(id: string): Promise<ProductoState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace activo." };
  const supabase = await createClient();
  const { error } = await supabase
    .from("productos")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error) return { error: "No se pudo eliminar: " + error.message };
  revalidatePath("/compras/productos");
  return { success: true };
}
