// app/auth/login/page.tsx
"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { motion } from "motion/react";
import { AuthLayout } from "@/components/auth/auth-layout";
import { FloatingField } from "@/components/auth/floating-field";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [remember, setRemember] = useState(true);

    return (
        <AuthLayout mode="login">
            <motion.form
                initial="hidden"
                animate="show"
                variants={{ show: { transition: { staggerChildren: 0.05 } } }}
                className="max-w-sm"
            >
                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Email"
                        type="email"
                        icon={Mail}
                        placeholder="youremail@gmail.com"
                        value={email}
                        onChange={setEmail}
                    />
                </motion.div>
                <motion.div variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}>
                    <FloatingField
                        label="Contraseña"
                        type="password"
                        placeholder="••••••••••"
                        value={password}
                        onChange={setPassword}
                    />
                </motion.div>

                <div className="mb-6 flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2 text-muted">
                        <input
                            type="checkbox"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                            className="size-4 rounded border-border accent-[var(--accent)]"
                        />
                        Recordar
                    </label>
                    <a href="/forgot-password" className="font-medium text-accent-fg hover:underline">
                        ¿Has olvidado tu contraseña?
                    </a>
                </div>

                <button
                    type="submit"
                    className="h-12 w-full rounded-md bg-primary text-sm font-medium text-primary-contrast transition-shadow duration-200 hover:shadow-md"
                >
                    Iniciar sesión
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
                            <SocialIcon provider={p} />
                        </button>
                    ))}
                </div>
            </motion.form>
        </AuthLayout>
    );
}

function SocialIcon({ provider }: { provider: string }) {
    // Sustituir por los SVG reales de marca cuando se integren los proveedores OAuth.
    return <span className="text-xs capitalize text-muted">{provider[0].toUpperCase()}</span>;
}