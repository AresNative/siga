import { Cpu, Car, Plane, Apple, Store, Anchor } from "lucide-react";

const LOCAL_AREAS = [
    {
        icon: Cpu,
        title: "Electrónica y Dispositivos Médicos",
        desc: "Control de inventarios de componentes, trazabilidad de lotes y órdenes de compra para proveedores especializados.",
        stat: "Sector clave en el corredor industrial",
    },
    {
        icon: Car,
        title: "Automotriz y Aeroespacial",
        desc: "Gestión de proveedores, subastas de insumos críticos y seguimiento de proyectos de subcontratación industrial.",
        stat: "Vocación de exportación y subcontrato",
    },
    {
        icon: Apple,
        title: "Procesamiento de Alimentos y Agroindustria",
        desc: "Trazabilidad de producto, control de inventario perecedero y liquidación de nómina para cuadrillas de campo.",
        stat: "Motor económico de Ensenada y San Quintín",
    },
    {
        icon: Store,
        title: "Comercio y Servicios (MIPyMES)",
        desc: "Punto de venta, facturación y control de gastos para negocios locales que ya cobran con tarjeta o transferencia.",
        stat: "29.1% de establecimientos en BC ya acepta pagos digitales",
    },
    {
        icon: Anchor,
        title: "Pesca y Acuacultura",
        desc: "Órdenes de compra de insumos, control de inventario por lote y gestión de proveedores marítimos.",
        stat: "Actividad histórica de la región",
    },
    {
        icon: Plane,
        title: "Turismo y Hospitalidad",
        desc: "Facturación rápida, control de consumos y nómina para personal eventual en temporada alta.",
        stat: "Fuerte flujo de visitantes durante todo el año",
    },
];

export function LocalAreas() {
    return (
        <section id="areas" className="scroll-mt-20 bg-bg py-24">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mb-16 text-center">
                    <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent-fg">
                        Hecho para Ensenada
                    </p>
                    <h2 className="text-3xl font-bold text-titles sm:text-4xl">
                        Diseñado para los sectores que mueven la región
                    </h2>
                    <p className="mx-auto mt-4 max-w-2xl text-lg text-muted">
                        Desde el corredor industrial hasta la agroindustria de San Quintín.
                        SIGA entiende cómo operan las empresas de Baja California.
                    </p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {LOCAL_AREAS.map((a) => (
                        <article
                            key={a.title}
                            className="group relative flex flex-col rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/30 hover:shadow-lg"
                        >
                            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent-fg transition-transform group-hover:scale-110">
                                <a.icon className="size-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-text">{a.title}</h3>
                            <p className="flex-1 text-sm leading-relaxed text-muted">{a.desc}</p>
                            <p className="mt-4 rounded-full bg-bg px-3 py-1 text-xs text-muted">
                                {a.stat}
                            </p>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}