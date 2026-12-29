import "server-only";
import { createClient } from "@/lib/supabase/server";

export type ApiCtx = {
  userId: string;
  tenantId: string;
  role: "owner" | "admin" | "member";
};

/**
 * Resuelve tenant/rol desde la sesión SSR (cookies).
 * Nunca acepta tenant_id del body.
 */
export async function getApiContext(): Promise<ApiCtx | null> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("active_tenant_id")
    .eq("id", user.id)
    .single();

  const tenantId = profile?.active_tenant_id;
  if (!tenantId) return null;

  const { data: membership } = await supabase
    .from("memberships")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", user.id)
    .single();

  if (!membership) return null;

  return {
    userId: user.id,
    tenantId,
    role: membership.role as ApiCtx["role"],
  };
}
