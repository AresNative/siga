// components/dashboard/dashboard-shell.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Search, Sparkles } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface DashboardNavItem {
    href: string;
    label: string;
    icon?: LucideIcon;
    badge?: number;
}

export function DashboardShell({
    children,
    nav,
    productName,
    userName,
    avatarUrl,
    onAsk,
}: {
    children: React.ReactNode;
    nav: DashboardNavItem[];
    productName: string;
    userName: string;
    avatarUrl?: string;
    onAsk?: () => void;
}) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen bg-bg">
            <header className="sticky top-0 z-30 border-b border-border bg-card/90 backdrop-blur">
                <div className="flex h-16 items-center gap-6 px-6">
                    <span className="flex items-center gap-2 font-[family-name:var(--font-heading)] font-semibold text-text">
                        <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-contrast text-sm">
                            {productName[0]}
                        </span>
                        {productName}
                    </span>

                    <nav className="flex items-center gap-1 text-sm">
                        {nav.map((item) => {
                            const active = pathname?.startsWith(item.href);
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`relative flex items-center gap-1.5 rounded-md px-3 py-2 transition-colors duration-200 ${active ? "bg-input font-medium text-text" : "text-muted hover:text-text"
                                        }`}
                                >
                                    {item.label}
                                    {!!item.badge && (
                                        <span className="flex size-4 items-center justify-center rounded-full bg-danger text-[10px] text-white">
                                            {item.badge}
                                        </span>
                                    )}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="ml-auto flex items-center gap-3">
                        <label className="relative hidden md:block">
                            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                            <input
                                placeholder="Search..."
                                className="h-9 w-56 rounded-md bg-input pl-9 pr-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                            />
                        </label>
                        <button aria-label="Notificaciones" className="relative text-muted hover:text-text">
                            <Bell className="size-5" />
                        </button>
                        <button
                            onClick={onAsk}
                            className="flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-shadow duration-200 hover:shadow-md"
                        >
                            <Sparkles className="size-4" />
                            Ask {productName}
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
            <main className="p-6">{children}</main>
        </div>
    );
}