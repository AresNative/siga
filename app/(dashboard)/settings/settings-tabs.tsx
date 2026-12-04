"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ALL_TABS = [
    { href: "/settings/organizacion", label: "Organización", roles: ["owner", "admin"] },
    { href: "/settings/miembros", label: "Miembros", roles: ["owner", "admin"] },
    { href: "/settings/preferencias", label: "Preferencias", roles: ["owner", "admin", "member"] },
] as const;

export function SettingsTabs({ role }: { role: "owner" | "admin" | "member" }) {
    const pathname = usePathname();
    const tabs = ALL_TABS.filter((t) => (t.roles as readonly string[]).includes(role));

    return (
        <nav className="flex gap-1 border-b border-border pb-px">
            {tabs.map((t) => {
                const active = pathname?.startsWith(t.href);
                return (
                    <Link
                        key={t.href}
                        href={t.href}
                        className={`rounded-t-md px-4 py-2 text-sm font-medium transition-colors ${active
                                ? "border-b-2 border-primary text-text"
                                : "text-muted hover:text-text"
                            }`}
                    >
                        {t.label}
                    </Link>
                );
            })}
        </nav>
    );
}