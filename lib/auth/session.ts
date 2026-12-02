import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

export const getSession = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null, tenantId: null, role: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, active_tenant_id")
    .eq("id", user.id)
    .single();

  let role: "owner" | "admin" | "member" | null = null;
  if (profile?.active_tenant_id) {
    const { data: membership } = await supabase
      .from("memberships")
      .select("role")
      .eq("tenant_id", profile.active_tenant_id)
      .eq("user_id", user.id)
      .single();
    role = (membership?.role as typeof role) ?? null;
  }

  return {
    user,
    profile,
    tenantId: profile?.active_tenant_id ?? null,
    role,
  };
});
