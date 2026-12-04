"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth/session";

export type PrefState = {
  error?: string;
  fieldErrors?: Record<string, string>;
  success?: boolean;
};

const PrefSchema = z.object({
  full_name: z.string().trim().min(2, "Nombre demasiado corto").max(80),
  avatar_url: z
    .string()
    .trim()
    .url("URL inválida")
    .optional()
    .or(z.literal("")),
});

export async function updatePreferencesAction(
  _prev: PrefState,
  formData: FormData,
): Promise<PrefState> {
  const { user } = await getSession();
  if (!user) return { error: "Sin sesión." };

  const parsed = PrefSchema.safeParse({
    full_name: formData.get("full_name"),
    avatar_url: formData.get("avatar_url"),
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

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      avatar_url: parsed.data.avatar_url || null,
    })
    .eq("id", user.id);

  if (error) return { error: error.message };
  revalidatePath("/settings/preferencias");
  revalidatePath("/dashboard");
  return { success: true };
}
