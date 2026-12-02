"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

const ItemSchema = z.object({
  producto_id: z.string().uuid(),
  cantidad: z.number().int().positive(),
  costo_unitario: z.number().nonnegative(),
});

const OrdenSchema = z.object({
  proveedor_id: z.string().uuid(),
  items: z.array(ItemSchema).min(1, "Agrega al menos un producto"),
});

export type OrdenState = { error?: string; success?: boolean; fieldErrors?: Record<string, string> };

export async function createOrdenAction(
  _prev: OrdenState,
  payload: unknown
): Promise<OrdenState> {
  const { tenantId } = await getSession();
  if (!tenantId) return { error: "Sin workspace activo." };

  const parsed = OrdenSchema.safeParse(payload);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors as any };
  }

  const supabase = await createClient();
  const total = parsed.data.items.reduce(
    (acc, i) => acc + i.cantidad * i.costo_unitario,
    0
  );

  // Folio seguro
  const { data: folioData, error: folioError } = await supabase.rpc("next_folio", {
    p_tenant_id: tenantId,
    p_tipo: "orden_compra",
  });
  if (folioError || folioData == null) return { error: folioError?.message ?? "Folio falló" };

  // Header
  const { data: orden, error: ordenError } = await supabase
    .from("ordenes_compra")
    .insert({
      tenant_id: tenantId,
      proveedor_id: parsed.data.proveedor_id,
      folio: folioData as number,
      estatus: "borrador",
      total,
    })
    .select("id")
    .single();

  if (ordenError || !orden) return { error: ordenError?.message ?? "Error creando orden" };

  // Items
  const { error: itemsError } = await supabase.from("ordenes_compra_items").insert(
    parsed.data.items.map((i) => ({
      tenant_id: tenantId,
      orden_id: orden.id,
      producto_id: i.producto_id,
      cantidad: i.cantidad,
      costo_unitario: i.costo_unitario,
    }))
  );

  if (itemsError) {
    // Rollback manual: eliminamos el header para no dejar órdenes huérfanas
    await supabase.from("ordenes_compra").delete().eq("id", orden.id).eq("tenant_id", tenantId);
    return { error: itemsError.message };
  }

  revalidatePath("/compras");
  return { success: true };
}