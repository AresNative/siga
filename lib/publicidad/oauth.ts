import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { metaEnv } from "./env";

type State = {
  t: string; // tenant
  u: string; // user
  p: "facebook" | "whatsapp";
  e: number; // expiración epoch ms
};

const b64url = (v: string | Buffer) => Buffer.from(v).toString("base64url");

function sign(body: string) {
  return createHmac("sha256", metaEnv().META_APP_SECRET)
    .update(body)
    .digest("base64url");
}

export function signState(payload: State) {
  const body = b64url(JSON.stringify(payload));
  return `${body}.${sign(body)}`;
}

export function verifyState(state: string): State | null {
  const [body, sig] = state.split(".");
  if (!body || !sig) return null;

  const expected = sign(body);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(body, "base64url").toString(),
    ) as State;
    if (!parsed?.t || !parsed?.u || Date.now() > parsed.e) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function facebookAuthUrl(state: string) {
  const e = metaEnv();
  const redirectUri = `${e.NEXT_PUBLIC_SITE_URL}/api/publicidad/oauth/facebook/callback`;
  const q = new URLSearchParams({
    client_id: e.META_APP_ID,
    redirect_uri: redirectUri,
    state,
    response_type: "code",
    config_id: e.META_LOGIN_CONFIG_ID,
  });
  return `https://www.facebook.com/${e.META_GRAPH_VERSION}/dialog/oauth?${q}`;
}

export async function fbExchangeCode(code: string) {
  const e = metaEnv();
  const redirectUri = `${e.NEXT_PUBLIC_SITE_URL}/api/publicidad/oauth/facebook/callback`;
  const q = new URLSearchParams({
    client_id: e.META_APP_ID,
    client_secret: e.META_APP_SECRET,
    redirect_uri: redirectUri,
    code,
  });

  const res = await fetch(
    `https://graph.facebook.com/${e.META_GRAPH_VERSION}/oauth/access_token?${q}`,
  );
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.access_token) {
    throw new Error(
      json?.error?.message ?? "No se pudo canjear el código de Facebook",
    );
  }
  return json.access_token as string;
}

export async function fbLongLived(shortToken: string) {
  const e = metaEnv();
  const q = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: e.META_APP_ID,
    client_secret: e.META_APP_SECRET,
    fb_exchange_token: shortToken,
  });

  const res = await fetch(
    `https://graph.facebook.com/${e.META_GRAPH_VERSION}/oauth/access_token?${q}`,
  );
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.access_token) {
    throw new Error(json?.error?.message ?? "No se pudo extender el token");
  }
  return json.access_token as string;
}

export type FbPage = {
  id: string;
  name: string;
  access_token: string;
  tasks?: string[];
  instagram_business_account?: { id: string; username?: string };
};

export async function fbMeAccounts(userToken: string): Promise<FbPage[]> {
  const e = metaEnv();
  const fields =
    "id,name,access_token,tasks,instagram_business_account{id,username}";
  const res = await fetch(
    `https://graph.facebook.com/${e.META_GRAPH_VERSION}/me/accounts?fields=${encodeURIComponent(fields)}&access_token=${encodeURIComponent(userToken)}`,
  );
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(json?.error?.message ?? "No se pudieron leer las páginas");
  }
  return (json?.data ?? []) as FbPage[];
}
