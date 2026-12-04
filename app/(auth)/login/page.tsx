"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import { motion } from "motion/react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { FloatingField } from "@/components/auth/floating-field";
import { loginAction, type ActionState } from "@/lib/auth/actions";
import { PublicNavbar } from "@/components/landing/public-navbar";

const initial: ActionState = {};

export default function LoginPage() {
    const [state, formAction, pending] = useActionState(loginAction, initial);

    return (
        <AuthLayout mode="login">
            <motion.form
                action={formAction}
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                className="max-w-sm"
            >
                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Correo"
                        name="email"
                        type="email"
                        icon={Mail}
                        placeholder="tucorreo@gmail.com"
                        error={state.fieldErrors?.email}
                        autoComplete="email"
                        required
                    />
                </motion.div>

                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Contraseña"
                        name="password"
                        type="password"
                        placeholder="••••••••••"
                        error={state.fieldErrors?.password}
                        autoComplete="current-password"
                        required
                    />
                </motion.div>

                {state.error && (
                    <p role="alert" className="mb-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                        {state.error}
                    </p>
                )}

                <div className="mb-6 flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 text-muted">
                        <input
                            type="checkbox"
                            name="remember"
                            defaultChecked
                            className="size-4 rounded border-border accent-[var(--accent)]"
                        />
                        Recordarme
                    </label>
                    <a href="/forgot-password" className="font-medium text-accent-fg hover:underline">
                        ¿Olvidaste tu contraseña?
                    </a>
                </div>

                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-contrast transition-shadow duration-200 hover:shadow-md disabled:opacity-70"
                >
                    {pending && (
                        <span className="size-4 animate-spin rounded-full border-2 border-primary-contrast/30 border-t-primary-contrast" />
                    )}
                    {pending ? "Entrando..." : "Iniciar sesión"}
                </button>

                <p className="my-5 text-center text-xs text-muted">O inicia sesión con</p>
                <div className="flex justify-center gap-3">
                    {["google", "facebook", "apple"].map((p) => (
                        <button
                            key={p}
                            type="button"
                            aria-label={`Continuar con ${p}`}
                            className="flex size-12 items-center justify-center rounded-md border border-border bg-card shadow-sm transition-transform duration-200 hover:-translate-y-px"
                        >
                            <span className="text-xs capitalize text-muted">{p[0].toUpperCase()}</span>
                        </button>
                    ))}
                </div>
            </motion.form>
        </AuthLayout>
    );
}