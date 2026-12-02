import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";


export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  // Chequeo barato antes de tocar firebase-admin
  if (
    !process.env.FIREBASE_PROJECT_ID ||
    !process.env.FIREBASE_CLIENT_EMAIL ||
    !process.env.FIREBASE_PRIVATE_KEY
  ) {
    return NextResponse.json(
      { error: "Firebase no configurado en este entorno" },
      { status: 503 }
    );
  }

  // Import dinámico: si algo del SDK falla, no rompe el build ni el arranque
  const { getFirebaseAdmin } = await import("@/lib/firebase/admin");

  let adminAuth;
  try {
    adminAuth = getFirebaseAdmin().auth;
  } catch (err) {
    return NextResponse.json(
      {
        error:
          "Error inicializando Firebase: " +
          (err instanceof Error ? err.message : "desconocido"),
      },
      { status: 500 }
    );
  }

  // RLS ya filtra membresías del propio usuario.
  const { data: profile } = await supabase
    .from("profiles")
    .select("active_tenant_id")
    .eq("id", user.id)
    .single();
  const tenantId = profile?.active_tenant_id;
  if (!tenantId) {
    return NextResponse.json({ error: "Sin workspace activo" }, { status: 409 });
  }

  const { data: membership } = await supabase
    .from("memberships")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", user.id)
    .single();
  if (!membership) {
    return NextResponse.json({ error: "No eres miembro" }, { status: 403 });
  }

  try {
    const token = await adminAuth.createCustomToken(user.id, {
      tenant_id: tenantId,
      role: membership.role,
    });
    return NextResponse.json(
      { token },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          "No se pudo emitir el custom token: " +
          (err instanceof Error ? err.message : "desconocido"),
      },
      { status: 500 }
    );
  }
}