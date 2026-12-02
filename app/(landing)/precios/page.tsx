import Link from "next/link";
import { Check, Sparkles, ArrowRight } from "lucide-react";
import {LocalAreas} from "@/components/landing/local-areas";

const PLANS = [
    {
        name: "Emprende",
        price: 249,
        period: "mes",
        description: "Para negocios locales que están dejando el cuaderno y el Excel.",
        features: [
            "1 usuario",
            "Facturación y ventas básicas",
            "Hasta 50 productos en catálogo",
            "Control de gastos simples",
            "Soporte por correo",
        ],
        cta: "Empezar gratis",
        highlighted: false,
    },
    {
        name: "Crece",
        price: 590,
        period: "mes",
        description: "El plan más popular entre MIPyMES de Ensenada que ya venden a diario.",
        features: [
            "3 usuarios incluidos",
            "Compras, ventas y nómina básica",
            "Productos y proveedores ilimitados",
            "Subastas de insumos (3 activas)",
            "Reportes de inventario y margen",
            "Soporte prioritario",
        ],
        cta: "Probar 14 días gratis",
        highlighted: true,
    },
    {
        name: "Industrial",
        price: 1290,
        period: "mes",
        description: "Para empresas con operación multi-sucursal o enfoque de exportación.",
        features: [
            "Usuarios ilimitados",
            "Todos los módulos (compras, ventas, nómina, proyectos, subastas)",
            "API y webhooks para integraciones",
            "Multi-workspace y roles avanzados",
            "Soporte dedicado en horario extendido",
        ],
        cta: "Hablar con ventas",
        highlighted: false,
    },
];

export default function PreciosPage() {
    return (
        <div className="bg-bg">
            <section className="py-24">
                <div className="mx-auto max-w-6xl px-6">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-titles sm:text-5xl">
                            Precios pensados para Ensenada
                        </h1>
                        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
                            Sin costos de implementación ocultos. Sin contratos forzosos.
                            La misma tecnología que usan las grandes industrias, al alcance de tu negocio local.
                        </p>
                    </div>

                    <div className="mt-16 grid gap-6 lg:grid-cols-3">
                        {PLANS.map((plan) => (
                            <div
                                key={plan.name}
                                className={`relative flex flex-col rounded-2xl border bg-card p-6 shadow-sm transition-all hover:shadow-md ${plan.highlighted
                                        ? "border-accent ring-2 ring-accent/20"
                                        : "border-border"
                                    }`}
                            >
                                {plan.highlighted && (
                                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-contrast">
                                        <Sparkles className="mr-1 inline size-3" />
                                        Más elegido en la región
                                    </span>
                                )}

                                <h2 className="text-lg font-semibold text-text">{plan.name}</h2>
                                <p className="mt-1 text-sm text-muted">{plan.description}</p>

                                <div className="mt-6 flex items-baseline gap-1">
                                    <span className="text-4xl font-bold text-titles">
                                        ${plan.price}
                                    </span>
                                    <span className="text-sm text-muted">MXN / {plan.period}</span>
                                </div>
                                <p className="mt-1 text-xs text-muted">+ IVA. Cancela cuando quieras.</p>

                                <ul className="mt-6 flex-1 space-y-3">
                                    {plan.features.map((f) => (
                                        <li key={f} className="flex items-start gap-2 text-sm">
                                            <Check className="mt-0.5 size-4 shrink-0 text-success" />
                                            <span className="text-text/80">{f}</span>
                                        </li>
                                    ))}
                                </ul>

                                <Link
                                    href={plan.name === "Industrial" ? "/contacto" : "/register"}
                                    className={`mt-8 flex h-11 items-center justify-center gap-2 rounded-full text-sm font-medium transition-transform hover:scale-[1.02] ${plan.highlighted
                                            ? "bg-primary text-primary-contrast"
                                            : "border border-border bg-bg text-text hover:bg-input"
                                        }`}
                                >
                                    {plan.cta}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </div>
                        ))}
                    </div>

                    <div className="mt-16 rounded-2xl border border-accent/20 bg-accent-soft/30 p-8 text-center">
                        <h3 className="text-lg font-semibold text-titles">
                            ¿Tu empresa está en el corredor industrial o es proveedora de la industria maquiladora?
                        </h3>
                        <p className="mt-2 text-sm text-muted">
                            Tenemos condiciones especiales para empresas de subcontratación industrial en Ensenada.
                            Hablemos de un plan a tu medida.
                        </p>
                        <Link
                            href="/contacto"
                            className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-primary px-6 text-sm font-medium text-primary-contrast"
                        >
                            Solicitar cotización <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}