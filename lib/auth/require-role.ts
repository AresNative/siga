import "server-only";
import { redirect } from "next/navigation";
import { getSession } from "./session";
import type { TenantRole } from "@/config/dashboard-nav";

export async function requireRole(allowed: TenantRole[]): Promise<{
  userId: string;
  tenantId: string;
  role: TenantRole;
}> {
  const { user, tenantId, role } = await getSession();

  if (!user) redirect("/login");
  if (!tenantId) redirect("/onboarding");
  if (!role || !allowed.includes(role)) redirect("/dashboard");

  return { userId: user.id, tenantId, role };
}
