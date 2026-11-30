// components/auth/auth-layout.tsx
"use client";

import { motion, AnimatePresence } from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronsRight, UserPlus, UserCheck, Download } from "lucide-react";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

const MOTION_EASE = [0.16, 1, 0.3, 1] as const;

const NAV = [
    { href: "/login", label: "Iniciar sesión", icon: UserCheck },
    { href: "/register", label: "Registrarse", icon: UserPlus },
] as const;

export function AuthLayout({
    children,
    mode,
}: {
    children: React.ReactNode;
    mode: "login" | "register";
}) {
    const pathname = usePathname();

    return (
        <div className="flex min-h-screen w-full items-center justify-center bg-bg p-4">
            <div className="relative flex w-full max-w-5xl overflow-visible rounded-xl border border-border bg-card shadow-md">
                {/* Rail izquierdo */}
                <aside className="hidden w-20 flex-col items-center gap-10 py-8 md:flex">
                    <ChevronsRight className="size-6 text-text" aria-hidden />
                    <nav className="flex flex-col items-center gap-8">
                        {NAV.map((item) => {
                            const active = pathname?.startsWith(item.href);
                            const Icon = item.icon;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className="relative flex flex-col items-center gap-1.5 text-xs"
                                    aria-current={active ? "page" : undefined}
                                >
                                    {active && (
                                        <motion.span
                                            layoutId="auth-nav-pill"
                                            className="absolute -left-5 h-6 w-1 rounded-full bg-accent"
                                            transition={{ duration: 0.2, ease: MOTION_EASE }}
                                        />
                                    )}
                                    <Icon
                                        className={`size-5 transition-colors duration-200 ${active ? "text-accent-fg" : "text-muted"
                                            }`}
                                    />
                                    <span className={active ? "font-medium text-accent-fg" : "text-muted"}>
                                        {item.label}
                                    </span>
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* Panel central: imagen + overlap */}
                <div className="relative hidden w-[300px] shrink-0 md:block">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={mode}
                            initial={{ opacity: 0, x: mode === "login" ? -24 : 24 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: mode === "login" ? 24 : -24 }}
                            transition={{ duration: 0.4, ease: MOTION_EASE }}
                            className="absolute -inset-y-6 left-0 right-0 overflow-hidden rounded-xl shadow-md"
                            style={{
                                background: `linear-gradient(165deg, var(--auth-from) 0%, var(--auth-to) 100%)`,
                            }}
                        >
                            <div className="flex h-full flex-col justify-end p-8 text-white">
                                <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold">
                                    {mode === "login" ? "Bienvenido de nuevo" : "Create your account"}
                                </h1>
                                <p className="mt-1 text-sm text-white/80">
                                    {mode === "login"
                                        ? "Por favor, introduce tus credenciales."
                                        : "A few details and you're in"}
                                </p>
                                <a
                                    href="/terms"
                                    className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/70 hover:text-white"
                                >
                                    Términos y condiciones
                                    <Download className="size-3.5" />
                                </a>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Panel derecho: formulario */}
                <div className="flex-1 p-8 md:p-10">
                    <div className="mb-6 flex items-center justify-between">
                        <div className="hidden md:block" />
                        {mode === "login" ? (
                            <p className="text-sm text-muted">
                                ¿No tienes una cuenta?{" "}
                                <Link href="/register" className="font-medium text-accent-fg hover:underline">
                                    Registrarse
                                </Link>
                            </p>
                        ) : (
                            <p className="text-sm text-muted">
                                Already have an account?{" "}
                                <Link href="/login" className="font-medium text-accent-fg hover:underline">
                                    Iniciar sesión
                                </Link>
                            </p>
                        )}
                    </div>
                    {children}
                </div>
            </div>

            <div className="absolute bottom-4 right-4">
                <ThemeSwitcherTrigger />
            </div>
        </div>
    );
}

// Botón flotante mínimo; el panel completo (ThemeSwitcher) vive en /settings.
function ThemeSwitcherTrigger() {
    return null; // placeholder: lo resolvemos cuando armemos /settings en la Fase 0 parte 2
}