"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeSwitcher } from "@/components/theme/theme-switcher";

const LINKS = [
    { href: "/#areas", label: "Áreas" },
    { href: "/#caracteristicas", label: "Características" },
    { href: "/precios", label: "Precios" },
    { href: "/#demo", label: "Demo" },
];

export function PublicNavbar() {
    const pathname = usePathname();

    return (
        <header className="fixed inset-x-0 top-0 z-50 border-b border-border/50 bg-bg/80 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
                <Link href="/" className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-contrast">
                        <img src="/favicon.svg" alt="Siga" className="size-6 text-text" aria-hidden />
                    </span>
                    <span className="text-xl font-bold tracking-tight text-text">SIGA</span>
                </Link>

                <nav className="hidden items-center gap-8 text-sm font-medium text-muted md:flex">
                    {LINKS.map((l) => {
                        const active = l.href === "/precios" && pathname === "/precios";
                        return (
                            <Link
                                key={l.href}
                                href={l.href}
                                className={`transition-colors hover:text-text ${active ? "text-text" : ""
                                    }`}
                            >
                                {l.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3">
                    <Link
                        href="/login"
                        className="hidden text-sm font-medium text-muted transition-colors hover:text-text sm:block"
                    >
                        Iniciar sesión
                    </Link>
                    <Link
                        href="/register"
                        className="flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-contrast transition-transform hover:scale-105 active:scale-95"
                    >
                        Prueba gratis
                    </Link>
                </div>
            </div>
        </header>
    );
}