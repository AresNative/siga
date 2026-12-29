// app/(dashboard)/publicidad/publicidad-nav.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
    { href: "/publicidad/crear", label: "Crear" },
    { href: "/publicidad/conexiones", label: "Conexiones" },
    { href: "/publicidad/historial", label: "Historial" },
];

export function PublicidadNav() {
    const pathname = usePathname();

    return (
        <nav className="flex gap-1 border-b border-border">
            {TABS.map((t) => {
                const active = pathname?.startsWith(t.href);
                return (
                    <Link
                        key={t.href}
                        href={t.href}
                        className={`px-4 py-2 text-sm rounded-t-md transition-colors ${active
                                ? "border-b-2 border-titles text-titles font-medium"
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