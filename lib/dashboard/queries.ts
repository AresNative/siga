import "server-only";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export interface DashboardStats {
  proveedores: number;
  ordenesPendientes: number;
  ordenesRecibidas: number;
  ordenesCanceladas: number;
  ordenesBorrador: number;
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const { tenantId } = await getSession();

  if (!tenantId) {
    return {
      proveedores: 0,
      ordenesPendientes: 0,
      ordenesRecibidas: 0,
      ordenesCanceladas: 0,
      ordenesBorrador: 0,
    };
  }

  const supabase = await createClient();

  // Ejecutamos en paralelo para no hacer waterfalls
  const [
    { count: proveedores },
    { count: ordenesPendientes },
    { count: ordenesRecibidas },
    { count: ordenesCanceladas },
    { count: ordenesBorrador },
  ] = await Promise.all([
    supabase
      .from("proveedores")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId),
    supabase
      .from("ordenes_compra")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("estatus", "enviada"),
    supabase
      .from("ordenes_compra")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("estatus", "recibida"),
    supabase
      .from("ordenes_compra")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("estatus", "cancelada"),
    supabase
      .from("ordenes_compra")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("estatus", "borrador"),
  ]);

  return {
    proveedores: proveedores ?? 0,
    ordenesPendientes: ordenesPendientes ?? 0,
    ordenesRecibidas: ordenesRecibidas ?? 0,
    ordenesCanceladas: ordenesCanceladas ?? 0,
    ordenesBorrador: ordenesBorrador ?? 0,
  };
}
