"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Sparkles } from "lucide-react";
import { DASHBOARD_NAV } from "@/config/dashboard-nav";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { filterNavByRole, type TenantRole } from "@/config/dashboard-nav";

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
    const pathname = usePathname();
    const nav = filterNavByRole(role);
    return (
        <div className="min-h-screen bg-bg">
            <header className="sticky top-0 z-30 border-b border-border bg-bg/85 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-[1440px] items-center gap-6 px-6">
                    {/* Logo */}
                    <Link href="/dashboard" className="flex shrink-0 items-center gap-2">
                        <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-contrast">
                            <img src="/favicon.svg" alt="Siga" className="size-6 text-text" aria-hidden />
                        </span>
                        <span className="text-sm font-semibold text-text">{productName}</span>
                    </Link>

                    {/* Tabs de navegación */}
                    <nav className="flex min-w-0 items-center gap-0.5 overflow-x-auto">
                        {DASHBOARD_NAV.map((item) => {
                            const active = pathname?.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm transition-colors duration-200 ${active
                                            ? "bg-primary text-primary-contrast"
                                            : "text-muted hover:bg-input hover:text-text"
                                        }`}
                                >
                                    {item.label}
                                    {!!item.badge && (
                                        <span
                                            className={`flex min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold leading-4 ${active
                                                    ? "bg-primary-contrast/20 text-primary-contrast"
                                                    : "bg-accent-soft text-accent-fg"
                                                }`}
                                        >
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    {/* Buscador */}
                    <label className="relative ml-auto hidden w-72 md:block">
                        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                        <input
                            placeholder="Buscar..."
                            className="h-9 w-full rounded-full border border-border bg-card pl-9 pr-14 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                        />
                        <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-border px-1.5 py-0.5 text-[10px] text-muted">
                            ⌘K
                        </span>
                    </label>

                    {/* Acciones derecha */}
                    <div className="flex shrink-0 items-center gap-2">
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

                        <LogoutButton />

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

            <main className="mx-auto max-w-[1440px] px-6 py-6">{children}</main>
        </div>
    );
}