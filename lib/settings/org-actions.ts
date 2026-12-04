"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/require-role";

export type OrgState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const OrgSchema = z.object({
  name: z.string().trim().min(2, "Nombre demasiado corto").max(80),
});

export async function updateOrgAction(
  _prev: OrgState,
  formData: FormData,
): Promise<OrgState> {
  const { tenantId } = await requireRole(["owner", "admin"]);
  const parsed = OrgSchema.safeParse({ name: formData.get("name") });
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

  const supabase = await createClient();
  const { error } = await supabase
    .from("tenants")
    .update({ name: parsed.data.name })
    .eq("id", tenantId);

  if (error) return { error: error.message };
  revalidatePath("/settings/organizacion");
  return { success: true };
}
