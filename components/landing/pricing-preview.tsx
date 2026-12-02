import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";

const PREVIEW_PLANS = [
    {
        name: "Emprende",
        price: 249,
        description: "Para negocios locales que digitalizan su operación.",
    },
    {
        name: "Crece",
        price: 590,
        description: "El más elegido entre MIPyMES de Ensenada.",
        highlighted: true,
        perks: ["3 usuarios", "Compras + Ventas + Nómina", "Subastas de insumos"],
    },
    {
        name: "Industrial",
        price: 1290,
        description: "Para empresas multi-sucursal y exportadoras.",
    },
];

export function PricingPreview() {
    return (
        <section id="precios-preview" className="scroll-mt-20 border-y border-border bg-card/50 py-24">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mb-16 text-center">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent-fg">
                        Precios locales
                    </p>
                    <h2 className="text-3xl font-bold text-titles sm:text-4xl">
                        Sin costos de implementación ocultos
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
                        La misma tecnología que usan las grandes industrias, al alcance de tu negocio.
                        Cancela cuando quieras.
                    </p>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">
                    {PREVIEW_PLANS.map((p) => (
                        <div
                            key={p.name}
                            className={`relative flex flex-col rounded-2xl border bg-card p-6 ${p.highlighted
                                    ? "border-accent shadow-md ring-2 ring-accent/20"
                                    : "border-border shadow-sm"
                                }`}
                        >
                            {p.highlighted && (
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-contrast">
                                    Más elegido
                                </span>
                            )}
                            <h3 className="text-lg font-semibold text-text">{p.name}</h3>
                            <p className="mt-1 text-sm text-muted">{p.description}</p>
                            <div className="mt-5 flex items-baseline gap-1">
                                <span className="text-4xl font-bold text-titles">${p.price}</span>
                                <span className="text-sm text-muted">MXN / mes</span>
                            </div>
                            {p.perks && (
                                <ul className="mt-4 space-y-2">
                                    {p.perks.map((k) => (
                                        <li key={k} className="flex items-start gap-2 text-sm text-text/80">
                                            <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                            {k}
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-12 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
                    <Link
                        href="/precios"
                        className="flex h-11 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-contrast transition-transform hover:scale-[1.02]"
                    >
                        Ver todos los planes <ArrowRight className="size-4" />
                    </Link>
                    <Link
                        href="/register"
                        className="flex h-11 items-center gap-2 rounded-full border border-border bg-bg px-6 text-sm font-medium text-text transition-colors hover:bg-input"
                    >
                        Probar 14 días gratis
                    </Link>
                </div>
            </div>
        </section>
    );
}