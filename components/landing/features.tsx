import { ShoppingCart, Tag, Gavel, Users, Wallet, ClipboardList } from "lucide-react";

const FEATURES = [
    { icon: ShoppingCart, title: "Compras", desc: "Gestiona proveedores y órdenes con RLS seguro por inquilino." },
    { icon: Tag, title: "Ventas y POS", desc: "Facturación rápida y descuento de inventario automático." },
    { icon: Gavel, title: "Subastas", desc: "Pujas en tiempo real con transacciones seguras del servidor." },
    { icon: Users, title: "Empleados", desc: "Expedientes y checador de asistencia integrado." },
    { icon: Wallet, title: "Nómina", desc: "Cálculo de periodos y recibos con acceso restringido." },
    { icon: ClipboardList, title: "Proyectos", desc: "Tableros Kanban con actualizaciones en tiempo real." },
];

export function Features() {
    return (
        <section id="caracteristicas" className="bg-bg py-24">
            <div className="mx-auto max-w-6xl px-6">
                <div className="mb-16 text-center">
                    <h2 className="text-3xl font-bold text-titles sm:text-4xl">Todo lo que necesitas, en un solo lugar</h2>
                    <p className="mt-4 text-lg text-muted">Módulos diseñados para trabajar juntos y escalar sin fricción.</p>
                </div>

                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {FEATURES.map((f, i) => (
                        <div key={i} className="group relative rounded-2xl border border-border bg-card p-6 transition-all hover:border-accent/30 hover:shadow-lg">
                            <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent-fg transition-transform group-hover:scale-110">
                                <f.icon className="size-6" />
                            </div>
                            <h3 className="mb-2 text-lg font-semibold text-text">{f.title}</h3>
                            <p className="text-sm leading-relaxed text-muted">{f.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}