"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
};

const email = z.string().trim().toLowerCase().email("Correo inválido");
const password = z.string().min(8, "Mínimo 8 caracteres");

const LoginSchema = z.object({ email, password });

const RegisterSchema = z.object({
  fullName: z.string().trim().min(2, "Nombre demasiado corto"),
  email,
  password,
  workspaceName: z.string().trim().min(2, "Nombre del workspace requerido"),
});

const fieldErrorsOf = (err: z.ZodError): Record<string, string> =>
  Object.fromEntries(
    Object.entries(
      err.flatten().fieldErrors as Record<string, string[] | undefined>,
    ).map(([k, v]) => [
      k,
      v?.[0] ?? "",
    ]),
  );

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = LoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function registerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = RegisterSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    workspaceName: formData.get("workspaceName"),
  });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
        workspace_name: parsed.data.workspaceName,
        // El trigger handle_new_user respeta esta bandera:
        // invited=true ⇒ no crea tenant propio (usará invitación).
        invited: "false",
      },
    },
  });
  if (error) return { error: error.message };

  // Si Supabase exige confirmación por correo, no habrá sesión todavía.
  if (!data.session) {
    return {
      success: "Revisa tu correo para confirmar la cuenta antes de entrar.",
    };
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function createWorkspaceAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = z
    .object({
      workspaceName: z.string().trim().min(2, "Nombre demasiado corto"),
    })
    .safeParse({ workspaceName: formData.get("workspaceName") });
  if (!parsed.success) return { fieldErrors: fieldErrorsOf(parsed.error) };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Sesión expirada. Inicia sesión de nuevo." };

  const { error } = await supabase.rpc("create_workspace", {
    workspace_name: parsed.data.workspaceName,
  });
  if (error) return { error: error.message };

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
