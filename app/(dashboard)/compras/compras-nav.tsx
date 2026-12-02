"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
    { href: "/compras", label: "Órdenes" },
    { href: "/compras/proveedores", label: "Proveedores" },
    { href: "/compras/productos", label: "Productos" },
    { href: "/compras/subastas", label: "Subastas" },
];

export function ComprasNav() {
    const pathname = usePathname();
    return (
        <nav className="flex gap-1 border-b border-border pb-px">
            {TABS.map((t) => {
                const active =
                    t.href === "/compras"
                        ? pathname === "/compras"
                        : pathname?.startsWith(t.href);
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