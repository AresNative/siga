"use client";

import { useActionState } from "react";
import { Mail, User, Building2 } from "lucide-react";
import { motion } from "motion/react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { FloatingField } from "@/components/auth/floating-field";
import { registerAction, type ActionState } from "@/lib/auth/actions";

const initial: ActionState = {};

export default function RegisterPage() {
    const [state, formAction, pending] = useActionState(registerAction, initial);

    return (
        <AuthLayout mode="register">
            <motion.form
                action={formAction}
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.04 } } }}
                className="max-w-sm"
            >
                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Nombre completo"
                        name="fullName"
                        icon={User}
                        error={state.fieldErrors?.fullName}
                        autoComplete="name"
                        required
                    />
                </motion.div>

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
                        placeholder="Mínimo 8 caracteres"
                        error={state.fieldErrors?.password}
                        autoComplete="new-password"
                        required
                    />
                </motion.div>

                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Nombre del workspace"
                        name="workspaceName"
                        icon={Building2}
                        placeholder="Mi empresa"
                        error={state.fieldErrors?.workspaceName}
                        required
                    />
                </motion.div>

                {state.error && (
                    <p role="alert" className="mb-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">
                        {state.error}
                    </p>
                )}
                {state.success && (
                    <p role="status" className="mb-4 rounded-md bg-success/10 px-3 py-2 text-sm text-success">
                        {state.success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-medium text-primary-contrast transition-shadow duration-200 hover:shadow-md disabled:opacity-70"
                >
                    {pending && (
                        <span className="size-4 animate-spin rounded-full border-2 border-primary-contrast/30 border-t-primary-contrast" />
                    )}
                    {pending ? "Creando cuenta..." : "Crear cuenta"}
                </button>

                <p className="mt-4 text-center text-xs text-muted">
                    Al registrarte aceptas los{" "}
                    <a href="/terms" className="underline">términos y condiciones</a>.
                </p>
            </motion.form>
        </AuthLayout>
    );
}