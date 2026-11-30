import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminAuth } from "@/lib/firebase/admin";

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  // RLS filtra: solo devuelve membresías del propio usuario.
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_tenant_id")
    .eq("id", user.id)
    .single();
  const tenantId = profile?.active_tenant_id;
  if (!tenantId)
    return NextResponse.json(
      { error: "Sin workspace activo" },
      { status: 409 },
    );

  const { data: membership } = await supabase
    .from("memberships")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", user.id)
    .single();
  if (!membership)
    return NextResponse.json({ error: "No eres miembro" }, { status: 403 });

  const token = await adminAuth.createCustomToken(user.id, {
    tenant_id: tenantId,
    role: membership.role,
  });
  return NextResponse.json(
    { token },
    { headers: { "Cache-Control": "no-store" } },
  );
}
