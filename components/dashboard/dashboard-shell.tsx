"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, Search, Sparkles, Settings } from "lucide-react";
import {
    filterNavByRole,
    type DashboardNavItem,
    type TenantRole,
} from "@/config/dashboard-nav";
import { LogoutButton } from "@/components/dashboard/logout-button";

const EASE = [0.16, 1, 0.3, 1] as const;

export function DashboardShell({
    children,
    productName,
    userName,
    avatarUrl,
    role,
    onAsk,
}: {
    children: React.ReactNode;
    productName: string;
    userName: string;
    avatarUrl?: string;
    role: TenantRole;
    onAsk?: () => void;
}) {
    const nav = filterNavByRole(role);

    return (
        <div className="flex min-h-screen bg-bg">
            <Sidebar nav={nav} productName={productName} />

            <div className="flex min-h-screen flex-1 flex-col md:pl-[72px]">
                <TopBar
                    productName={productName}
                    userName={userName}
                    avatarUrl={avatarUrl}
                    onAsk={onAsk}
                />
                <main className="flex-1 p-4 pb-24 md:p-6 lg:pb-6">{children}</main>
            </div>

            <MobileBar nav={nav} />
        </div>
    );
}

/* ────────────────────────────── SIDEBAR ────────────────────────────── */

function Sidebar({
    nav,
    productName,
}: {
    nav: DashboardNavItem[];
    productName: string;
}) {
    const pathname = usePathname();
    const [hovered, setHovered] = useState<string | null>(null);
    const settingsActive = pathname?.startsWith("/settings");

    return (
        <aside
            className="fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col items-center gap-1 border-r border-border bg-card py-4 md:flex"
            aria-label="Navegación principal"
        >
            {/* Logo */}
            <Link
                href="/dashboard"
                className="mb-3 flex size-10 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-contrast"
                aria-label={productName}
            >
                {productName[0]}
            </Link>

            {/* Módulos */}
            <nav className="flex flex-1 flex-col items-center gap-1">
                {nav.map((item) => {
                    const active = pathname?.startsWith(item.href);
                    const Icon = item.icon;
                    return (
                        <RailLink
                            key={item.href}
                            href={item.href}
                            label={item.label}
                            active={!!active}
                            badge={item.badge}
                            hovered={hovered === item.href}
                            onHoverStart={() => setHovered(item.href)}
                            onHoverEnd={() => setHovered(null)}
                        >
                            <Icon
                                className={`size-5 transition-colors duration-200 ${active ? "text-accent-fg" : "text-muted group-hover:text-text"
                                    }`}
                            />
                        </RailLink>
                    );
                })}
            </nav>

            {/* Ajustes + logout */}
            <div className="mt-auto flex flex-col items-center gap-1 border-t border-border pt-2">
                <RailLink
                    href="/settings/preferencias"
                    label="Configuración"
                    active={!!settingsActive}
                    hovered={hovered === "__settings"}
                    onHoverStart={() => setHovered("__settings")}
                    onHoverEnd={() => setHovered(null)}
                >
                    <Settings
                        className={`size-5 transition-colors duration-200 ${settingsActive ? "text-accent-fg" : "text-muted group-hover:text-text"
                            }`}
                    />
                </RailLink>
                <LogoutButton />
            </div>
        </aside>
    );
}

function RailLink({
    href,
    label,
    active,
    badge,
    hovered,
    onHoverStart,
    onHoverEnd,
    children,
}: {
    href: string;
    label: string;
    active: boolean;
    badge?: number;
    hovered: boolean;
    onHoverStart: () => void;
    onHoverEnd: () => void;
    children: React.ReactNode;
}) {
    return (
        <Link
            href={href}
            onMouseEnter={onHoverStart}
            onMouseLeave={onHoverEnd}
            aria-current={active ? "page" : undefined}
            aria-label={label}
            className="group relative flex size-11 items-center justify-center rounded-lg"
        >
            {active && (
                <motion.span
                    layoutId="dash-nav-pill"
                    className="absolute inset-0 rounded-lg bg-accent-soft"
                    transition={{ duration: 0.2, ease: EASE }}
                />
            )}
            <span className="relative z-10">{children}</span>
            {!!badge && (
                <span className="absolute right-0.5 top-0.5 z-10 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[9px] font-semibold leading-4 text-white">
                    {badge}
                </span>
            )}

            <AnimatePresence>
                {hovered && (
                    <motion.span
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.15 }}
                        role="tooltip"
                        className="pointer-events-none absolute left-14 top-1/2 z-20 -translate-y-1/2 whitespace-nowrap rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-contrast shadow-md"
                    >
                        {label}
                    </motion.span>
                )}
            </AnimatePresence>
        </Link>
    );
}

/* ────────────────────────────── TOP BAR ────────────────────────────── */

function TopBar({
    productName,
    userName,
    avatarUrl,
    onAsk,
}: {
    productName: string;
    userName: string;
    avatarUrl?: string;
    onAsk?: () => void;
}) {
    return (
        <header className="sticky top-0 z-20 border-b border-border bg-bg/85 backdrop-blur">
            <div className="flex h-14 items-center gap-4 px-4 md:px-6">
                {/* Logo móvil (en desktop vive en el rail) */}
                <span className="flex items-center gap-2 md:hidden">
                    <span className="flex size-7 items-center justify-center rounded-md bg-primary text-[11px] font-bold text-primary-contrast">
                        {productName[0]}
                    </span>
                    <span className="text-sm font-semibold text-text">{productName}</span>
                </span>

                {/* Buscador */}
                <label className="relative ml-auto hidden max-w-md flex-1 md:ml-0 md:block">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input
                        placeholder="Buscar..."
                        className="h-9 w-full rounded-full border border-border bg-card pl-9 pr-14 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                    />
                    <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
                        ⌘K
                    </span>
                </label>

                <div className="ml-auto flex items-center gap-2">
                    <button
                        type="button"
                        aria-label="Notificaciones"
                        className="relative flex size-9 items-center justify-center rounded-full text-muted transition-colors hover:bg-input hover:text-text"
                    >
                        <Bell className="size-4" />
                        <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] font-medium text-white">
                            7
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={onAsk}
                        className="flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-sm font-medium text-accent-contrast transition-shadow hover:shadow-md"
                    >
                        <Sparkles className="size-4" />
                        <span className="hidden sm:inline">Preguntar a {productName}</span>
                    </button>

                    {avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={avatarUrl} alt={userName} className="size-8 rounded-full" />
                    ) : (
                        <span className="flex size-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-fg">
                            {userName[0]}
                        </span>
                    )}
                </div>
            </div>
        </header>
    );
}

/* ────────────────────────────── MOBILE BAR ────────────────────────────── */

function MobileBar({ nav }: { nav: DashboardNavItem[] }) {
    const pathname = usePathname();
    const settingsActive = pathname?.startsWith("/settings");

    return (
        <nav
            className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-1 overflow-x-auto border-t border-border bg-card px-2 py-2 md:hidden"
            aria-label="Navegación principal"
        >
            {nav.map((item) => {
                const active = pathname?.startsWith(item.href);
                const Icon = item.icon;
                return (
                    <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        aria-label={item.label}
                        className="relative flex size-14 shrink-0 flex-col items-center justify-center gap-0.5"
                    >
                        {active && (
                            <span className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-accent" />
                        )}
                        <Icon
                            className={`size-5 ${active ? "text-accent-fg" : "text-muted"}`}
                        />
                        <span
                            className={`text-[10px] ${active ? "font-medium text-accent-fg" : "text-muted"
                                }`}
                        >
                            {item.label}
                        </span>
                        {!!item.badge && (
                            <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-danger text-[9px] text-white">
                                {item.badge}
                            </span>
                        )}
                    </Link>
                );
            })}

            <Link
                href="/settings/preferencias"
                aria-label="Configuración"
                className="relative flex size-14 shrink-0 flex-col items-center justify-center gap-0.5"
            >
                {settingsActive && (
                    <span className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-accent" />
                )}
                <Settings
                    className={`size-5 ${settingsActive ? "text-accent-fg" : "text-muted"}`}
                />
                <span
                    className={`text-[10px] ${settingsActive ? "font-medium text-accent-fg" : "text-muted"
                        }`}
                >
                    Ajustes
                </span>
            </Link>
        </nav>
    );
}