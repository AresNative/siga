import { NextResponse, connection } from "next/server";
import { getApiContext } from "@/lib/publicidad/context";
import { signState, facebookAuthUrl } from "@/lib/publicidad/oauth";

export async function GET() {
  await connection(); // 👈 declara que este handler es dinámico

  const ctx = await getApiContext();
  if (!ctx)
    return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  if (ctx.role === "member") {
    return NextResponse.json(
      { error: "Solo owner/admin pueden conectar cuentas" },
      { status: 403 },
    );
  }

  const state = signState({
    t: ctx.tenantId,
    u: ctx.userId,
    p: "facebook",
    e: Date.now() + 10 * 60_000,
  });

  return NextResponse.redirect(facebookAuthUrl(state));
}
