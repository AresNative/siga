// app/(dashboard)/dashboard/page.tsx
import {
    CheckCircle2,
    UserCog,
    AlertTriangle,
    Clock,
} from "lucide-react";
import { ProgressDonut } from "@/components/dashboard/progress-donut";
import { KpiPill } from "@/components/dashboard/kpi-pill";
import { ScheduleTable } from "@/components/dashboard/schedule-table";
import { ActivityInbox } from "@/components/dashboard/activity-inbox";

// Datos de ejemplo — sustituir por consultas reales a Supabase en cada módulo.
const KPIS = [
    { icon: CheckCircle2, value: 96, label: "Listos", tone: "success" as const },
    { icon: UserCog, value: 14, label: "En proceso", tone: "accent" as const },
    { icon: Clock, value: 7, label: "Te necesitan", tone: "info" as const },
    { icon: AlertTriangle, value: 11, label: "En riesgo", tone: "danger" as const },
];

const SCHEDULE_ROWS = [
    {
        responsable: "Dra. Pérez",
        area: "Compras",
        slots: [
            { hora: "9:00", estado: "listo" as const, label: "Orden #102" },
            { hora: "9:40", estado: "en_proceso" as const, label: "Orden #103" },
            { hora: "10:15", estado: "riesgo" as const, label: "Orden #104" },
        ],
    },
    {
        responsable: "Lic. Gómez",
        area: "Ventas",
        slots: [
            { hora: "9:05", estado: "listo" as const, label: "Venta #88" },
            { hora: "10:10", estado: "listo" as const, label: "Venta #89" },
            { hora: "11:20", estado: "te_necesita" as const, label: "Venta #90" },
        ],
    },
];

const ACTIVITY = [
    { id: "1", titulo: "Orden de compra #104 requiere aprobación", subtitulo: "Proveedor: Distribuidora Guerra", hora: "09:40" },
    { id: "2", titulo: "Venta #90 pendiente de pago", subtitulo: "Cliente: Mercado Provimarket", hora: "09:45" },
    { id: "3", titulo: "Puja nueva en subasta #12", subtitulo: "Monto: $4,200", hora: "10:02" },
];

export default function DashboardPage() {
    return (
        <div className="mx-auto max-w-6xl space-y-6">
            <header>
                <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-titles">
                    Buenos días, Juan
                </h1>
                <p className="mt-1 text-sm text-muted">
                    96 de 128 tareas listas. Tus agentes están trabajando en 14.
                </p>
            </header>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <section className="rounded-lg border border-border bg-card p-5 shadow-sm lg:col-span-2">
                    <h2 className="mb-4 text-sm font-semibold text-titles">Estado general</h2>
                    <div className="flex flex-col items-center gap-6 sm:flex-row">
                        <ProgressDonut value={75} label="listo ahora" />
                        <div className="grid flex-1 grid-cols-2 gap-3">
                            {KPIS.map((k) => (
                                <KpiPill key={k.label} {...k} />
                            ))}
                        </div>
                    </div>
                </section>

                <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-titles">Actividad reciente</h2>
                        <button className="text-xs font-medium text-accent-fg hover:underline">Ver todo</button>
                    </div>
                    <ActivityInbox items={ACTIVITY} />
                </section>
            </div>

            <section className="rounded-lg border border-border bg-card p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold text-titles">Agenda del equipo</h2>
                <ScheduleTable rows={SCHEDULE_ROWS} />
            </section>
        </div>
    );
}