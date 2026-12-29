import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { encryptToken, decryptToken } from "./crypto";

export type Platform = "facebook" | "instagram" | "whatsapp";
export type Role = "owner" | "admin" | "member";

export type Connection = {
  id: string;
  platform: Platform;
  external_account_id: string;
  external_account_name: string | null;
  parent_external_id: string | null;
  status: "active" | "needs_reauth" | "revoked";
  owner_user_id: string | null;
  created_at: string;
};

const SELECT =
  "id, platform, external_account_id, external_account_name, parent_external_id, status, owner_user_id, created_at";

export async function listConnections(
  tenantId: string,
  userId: string,
  role: Role,
): Promise<Connection[]> {
  let q = supabaseAdmin()
    .from("social_connections")
    .select(SELECT)
    .eq("tenant_id", tenantId);

  if (role === "member") {
    // member: solo conexiones compartidas (owner null) o propias
    q = q.or(`owner_user_id.is.null,owner_user_id.eq.${userId}`);
  }

  const { data } = await q.order("platform").order("created_at");
  return (data ?? []) as Connection[];
}

export async function getConnectionById(
  tenantId: string,
  userId: string,
  role: Role,
  id: string,
): Promise<Connection | null> {
  const { data } = await supabaseAdmin()
    .from("social_connections")
    .select(SELECT)
    .eq("id", id)
    .eq("tenant_id", tenantId)
    .maybeSingle();

  if (!data) return null;
  const conn = data as Connection;

  if (
    role === "member" &&
    conn.owner_user_id !== null &&
    conn.owner_user_id !== userId
  ) {
    return null;
  }
  return conn;
}

export async function resolveConnection(
  tenantId: string,
  userId: string,
  role: Role,
  platform: Platform,
  connectionId?: string,
): Promise<Connection | null> {
  if (connectionId) {
    const conn = await getConnectionById(tenantId, userId, role, connectionId);
    if (!conn || conn.platform !== platform || conn.status !== "active")
      return null;
    return conn;
  }

  let q = supabaseAdmin()
    .from("social_connections")
    .select(SELECT)
    .eq("tenant_id", tenantId)
    .eq("platform", platform)
    .eq("status", "active");

  if (role === "member") {
    q = q.or(`owner_user_id.is.null,owner_user_id.eq.${userId}`);
  }

  const { data } = await q
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  return (data as Connection | null) ?? null;
}

export async function getConnectionToken(
  connectionId: string,
): Promise<string> {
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
}): Promise<string> {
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
