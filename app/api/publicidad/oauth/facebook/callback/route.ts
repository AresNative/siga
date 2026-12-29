import { NextRequest, NextResponse } from "next/server";
import {
  verifyState,
  fbExchangeCode,
  fbLongLived,
  fbMeAccounts,
} from "@/lib/publicidad/oauth";
import { upsertConnection } from "@/lib/publicidad/connections";

export async function GET(req: NextRequest) {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");
  const stateRaw = searchParams.get("state");
  const errorParam = searchParams.get("error");
  const errorReason = searchParams.get("error_reason");

  if (errorParam) {
    return NextResponse.redirect(
      `${base}/publicidad/conexiones?error=${encodeURIComponent(errorReason ?? errorParam)}`,
    );
  }

  if (!code || !stateRaw) {
    return NextResponse.redirect(`${base}/publicidad/conexiones?error=oauth`);
  }

  const state = verifyState(stateRaw);
  if (!state || state.p !== "facebook") {
    return NextResponse.redirect(`${base}/publicidad/conexiones?error=state`);
  }

  try {
    let userToken = await fbExchangeCode(code);
    try {
      userToken = await fbLongLived(userToken);
    } catch {
      // si falla la extensión seguimos con el token obtenido
    }

    const pages = await fbMeAccounts(userToken);
    const manageable = pages.filter(
      (p) =>
        !p.tasks ||
        p.tasks.includes("MANAGE") ||
        p.tasks.includes("CREATE_CONTENT"),
    );

    let connected = 0;

    for (const page of manageable) {
      await upsertConnection({
        tenantId: state.t,
        userId: state.u,
        platform: "facebook",
        externalAccountId: page.id,
        name: page.name,
        token: page.access_token,
        metadata: { tasks: page.tasks ?? [] },
      });
      connected++;

      if (page.instagram_business_account?.id) {
        await upsertConnection({
          tenantId: state.t,
          userId: state.u,
          platform: "instagram",
          externalAccountId: page.instagram_business_account.id,
          parentId: page.id,
          name: page.instagram_business_account.username ?? page.name,
          token: page.access_token,
          metadata: { page_id: page.id },
        });
        connected++;
      }
    }

    return NextResponse.redirect(
      `${base}/publicidad/conexiones?ok=${connected}`,
    );
  } catch (err) {
    const message = encodeURIComponent((err as Error).message.slice(0, 200));
    return NextResponse.redirect(
      `${base}/publicidad/conexiones?error=${message}`,
    );
  }
}
