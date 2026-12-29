import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { encryptToken, decryptToken } from "./crypto";

export type Platform = "facebook" | "instagram" | "whatsapp";

export async function upsertConnection(input: {
  tenantId: string;
  userId: string;
  platform: Platform;
  externalAccountId: string;
  name?: string;
  parentId?: string;
  token: string;
  scopes?: string[];
  metadata?: Record<string, unknown>;
}) {
  const admin = supabaseAdmin();

  const { data: conn, error } = await admin
    .from("social_connections")
    .upsert(
      {
        tenant_id: input.tenantId,
        owner_user_id: null, // compartida del tenant
        platform: input.platform,
        external_account_id: input.externalAccountId,
        external_account_name: input.name ?? null,
        parent_external_id: input.parentId ?? null,
        scopes: input.scopes ?? [],
        metadata: input.metadata ?? {},
        status: "active",
        created_by: input.userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "tenant_id,platform,external_account_id" },
    )
    .select("id")
    .single();

  if (error) throw new Error(error.message);

  const secret = encryptToken(input.token);
  const { error: secErr } = await admin
    .from("social_connection_secrets")
    .upsert(
      {
        connection_id: conn.id,
        ...secret,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "connection_id" },
    );

  if (secErr) throw new Error(secErr.message);
  return conn.id as string;
}

export async function listConnections(tenantId: string) {
  const { data } = await supabaseAdmin()
    .from("social_connections")
    .select(
      "id, platform, external_account_id, external_account_name, parent_external_id, status, owner_user_id, created_at",
    )
    .eq("tenant_id", tenantId)
    .order("platform")
    .order("created_at");

  return data ?? [];
}

export async function resolveConnection(
  tenantId: string,
  platform: Platform,
  connectionId?: string,
) {
  let q = supabaseAdmin()
    .from("social_connections")
    .select(
      "id, platform, external_account_id, parent_external_id, external_account_name, status",
    )
    .eq("tenant_id", tenantId)
    .eq("platform", platform)
    .eq("status", "active");

  if (connectionId) q = q.eq("id", connectionId);

  const { data } = await q
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function getConnectionToken(connectionId: string) {
  const { data } = await supabaseAdmin()
    .from("social_connection_secrets")
    .select("token_enc, token_iv, token_tag")
    .eq("connection_id", connectionId)
    .single();

  if (!data) throw new Error("Conexión sin token");
  return decryptToken(data);
}

export async function markNeedsReauth(connectionId: string) {
  await supabaseAdmin()
    .from("social_connections")
    .update({ status: "needs_reauth", updated_at: new Date().toISOString() })
    .eq("id", connectionId);
}
