// components/dashboard/dashboard-shell.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Search, Sparkles, LogOut } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface DashboardNavItem {
    href: string;
    label: string;
    icon: LucideIcon;
    badge?: number;
}

const EASE = [0.16, 1, 0.3, 1] as const;

export function DashboardShell({
    children,
    nav,
    productName,
    userName,
    avatarUrl,
    onAsk,
    onLogout,
}: {
    children: React.ReactNode;
    nav: DashboardNavItem[];
    productName: string;
    userName: string;
    avatarUrl?: string;
    onAsk?: () => void;
    onLogout?: () => void;
}) {
    return (
        <div className="flex min-h-screen bg-bg">
            <div className="flex min-h-screen flex-1 flex-col">
                <header className="sticky top-0 z-20 border-b border-border bg-card/90 backdrop-blur">
                    <div className="flex h-16 items-center gap-4 px-4 md:px-6">
                        <span className="flex items-center gap-2 font-[family-name:var(--font-heading)] font-semibold text-text">
                            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-contrast text-sm">
                                {productName[0]}
                            </span>
                            <span className="hidden sm:inline">{productName}</span>
                        </span>

                        <label className="relative ml-2 hidden flex-1 max-w-xs md:ml-6 md:block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                            <input
                                placeholder="Buscar..."
                                className="h-9 w-full rounded-md bg-input pl-9 pr-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                            />
                        </label>

                        <div className="ml-auto flex items-center gap-2 md:gap-3">
                            <button aria-label="Notificaciones" className="relative text-muted hover:text-text">
                                <Bell className="size-5" />
                            </button>
                            <button
                                onClick={onAsk}
                                className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-2 text-xs font-medium text-accent-contrast transition-shadow duration-200 hover:shadow-md md:px-4 md:text-sm"
                            >
                                <Sparkles className="size-4" />
                                <span className="hidden sm:inline">Preguntar a {productName}</span>
                            </button>
                            {avatarUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={avatarUrl} alt={userName} className="size-8 rounded-full" />
                            ) : (
                                <span className="flex size-8 items-center justify-center rounded-full bg-input text-xs font-medium text-text">
                                    {userName[0]}
                                </span>
                            )}
                        </div>
                    </div>
                </header>

                {/* pb-20: espacio para la barra inferior en móvil; md:pr-6: recupera el hueco del sidebar derecho */}
                <main className="flex-1 p-4 pb-20 md:p-6 md:pr-[88px] lg:pb-6">{children}</main>
            </div>

            {/* Escritorio: sidebar fijo a la derecha */}
            <aside
                className="fixed inset-y-0 right-0 z-30 hidden w-[72px] flex-col items-center gap-1 border-l border-border bg-card py-4 md:flex"
                aria-label="Navegación principal"
            >
                <NavLinks nav={nav} variant="rail" />
                {onLogout && (
                    <button
                        onClick={onLogout}
                        aria-label="Cerrar sesión"
                        className="mt-auto flex size-12 items-center justify-center text-muted transition-colors duration-200 hover:text-danger"
                    >
                        <LogOut className="size-5" />
                    </button>
                )}
            </aside>

            {/* Móvil: barra inferior, siempre visible, con scroll horizontal si hay más de 5 ítems */}
            <nav
                className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-1 overflow-x-auto border-t border-border bg-card px-2 py-2 md:hidden"
                aria-label="Navegación principal"
            >
                <NavLinks nav={nav} variant="bar" />
            </nav>
        </div>
    );
}

function NavLinks({
    nav,
    variant,
}: {
    nav: DashboardNavItem[];
    variant: "rail" | "bar";
}) {
    const pathname = usePathname();
    const [hovered, setHovered] = useState<string | null>(null);
    const layoutId = variant === "rail" ? "dash-nav-pill-rail" : "dash-nav-pill-bar";

    return (
        <>
            {nav.map((item) => {
                const active = pathname?.startsWith(item.href);
                const Icon = item.icon;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        onMouseEnter={() => variant === "rail" && setHovered(item.href)}
                        onMouseLeave={() => variant === "rail" && setHovered(null)}
                        aria-current={active ? "page" : undefined}
                        aria-label={item.label}
                        className={`relative flex shrink-0 items-center justify-center ${variant === "rail" ? "size-12" : "size-14 flex-col gap-0.5"
                            }`}
                    >
                        {active && (
                            <motion.span
                                layoutId={layoutId}
                                className={`absolute z-0 bg-[var(--nav-active)] ${variant === "rail" ? "inset-0 rounded-full" : "inset-x-1 top-0.5 h-1 rounded-full"
                                    }`}
                                transition={{ duration: 0.2, ease: EASE }}
                            />
                        )}
                        <Icon
                            className={`relative z-10 size-5 transition-colors duration-200 ${active ? "text-[var(--nav-active-contrast)]" : "text-muted"
                                } ${variant === "bar" && active ? "text-accent-fg" : ""}`}
                        />
                        {variant === "bar" && (
                            <span className={`relative z-10 text-[10px] ${active ? "font-medium text-accent-fg" : "text-muted"}`}>
                                {item.label}
                            </span>
                        )}
                        {!!item.badge && (
                            <span className="absolute right-1 top-0.5 z-10 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] text-white">
                                {item.badge}
                            </span>
                        )}

                        {variant === "rail" && (
                            <AnimatePresence>
                                {hovered === item.href && (
                                    <motion.span
                                        initial={{ opacity: 0, x: 6 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: 6 }}
                                        transition={{ duration: 0.15 }}
                                        role="tooltip"
                                        className="pointer-events-none absolute right-16 top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-contrast shadow-md"
                                    >
                                        {item.label}
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        )}
                    </Link>
                );
            })}
        </>
    );
}