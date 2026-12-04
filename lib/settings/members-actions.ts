"use server";

import { randomBytes, createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/require-role";

export type MemberState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
  inviteUrl?: string;
};

const InviteSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo inválido"),
  role: z.enum(["admin", "member"]),
});

export async function inviteMemberAction(
  _prev: MemberState,
  formData: FormData,
): Promise<MemberState> {
  const { tenantId, role: myRole } = await requireRole(["owner", "admin"]);
  const parsed = InviteSchema.safeParse({
    email: formData.get("email"),
    role: formData.get("role"),
  });
  if (!parsed.success) {
    return {
      fieldErrors: Object.fromEntries(
        Object.entries(parsed.error.flatten().fieldErrors).map(([k, v]) => [
          k,
          v?.[0] ?? "",
        ]),
      ),
    };
  }

  // Un admin no puede invitar a otro admin (solo owner puede)
  if (parsed.data.role === "admin" && myRole !== "owner") {
    return { error: "Solo el propietario puede invitar administradores." };
  }

  const supabase = await createClient();

  // ¿Ya es miembro?
  const { data: existing } = await supabase
    .from("memberships")
    .select("user_id, profiles:user_id(email)")
    .eq("tenant_id", tenantId);

  const token = randomBytes(32).toString("hex");
  const tokenHash = createHash("sha256").update(token).digest("hex");

  const { error } = await supabase.from("invitations").insert({
    tenant_id: tenantId,
    email: parsed.data.email,
    role: parsed.data.role,
    token_hash: tokenHash,
  });

  if (error) return { error: error.message };

  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  revalidatePath("/settings/miembros");
  return { success: true, inviteUrl: `${base}/invite/${token}` };
}

export async function revokeInvitationAction(id: string): Promise<MemberState> {
  const { tenantId } = await requireRole(["owner", "admin"]);
  const supabase = await createClient();
  const { error } = await supabase
    .from("invitations")
    .delete()
    .eq("id", id)
    .eq("tenant_id", tenantId);
  if (error) return { error: error.message };
  revalidatePath("/settings/miembros");
  return { success: true };
}

export async function updateMemberRoleAction(
  userId: string,
  newRole: "owner" | "admin" | "member",
): Promise<MemberState> {
  const { tenantId, userId: myId } = await requireRole(["owner"]);

  const supabase = await createClient();

  // ¿Cuántos owners hay?
  const { count: ownerCount } = await supabase
    .from("memberships")
    .select("*", { count: "exact", head: true })
    .eq("tenant_id", tenantId)
    .eq("role", "owner");

  // Si estoy bajando al último owner, bloquear
  const { data: current } = await supabase
    .from("memberships")
    .select("role")
    .eq("tenant_id", tenantId)
    .eq("user_id", userId)
    .single();

  if (
    current?.role === "owner" &&
    newRole !== "owner" &&
    (ownerCount ?? 0) <= 1
  ) {
    return { error: "No puedes degradar al último propietario del workspace." };
  }

  const { error } = await supabase
    .from("memberships")
    .update({ role: newRole })
    .eq("tenant_id", tenantId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/settings/miembros");
  return { success: true };
}

export async function removeMemberAction(userId: string): Promise<MemberState> {
  const { tenantId, userId: myId } = await requireRole(["owner", "admin"]);
  if (userId === myId) return { error: "No puedes removerte a ti mismo." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("memberships")
    .delete()
    .eq("tenant_id", tenantId)
    .eq("user_id", userId);

  if (error) return { error: error.message };
  revalidatePath("/settings/miembros");
  return { success: true };
}
