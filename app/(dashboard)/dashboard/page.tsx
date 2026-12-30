import { Suspense } from "react";
import { connection } from "next/server";
import { getDashboardStats } from "@/lib/dashboard/queries";
import { ReadinessCard } from "@/components/dashboard/readiness-card";
import { ProviderSchedule, type ScheduleRow } from "@/components/dashboard/provider-schedule";
import { AgentInbox, type AgentInboxItem } from "@/components/dashboard/agent-inbox";
import { AskPanel } from "@/components/dashboard/ask-panel";
import { getSession } from "@/lib/auth/session";
import { DashboardPageSkeleton } from "@/components/dashboard/dashboard-skeletons";

// Datos de ejemplo para la agenda y el inbox (los conectaremos a BD en la Fase 1)
const SCHEDULE: ScheduleRow[] = [
    {
        responsable: "Juan Pérez",
        area: "Compras",
        slots: [
            { hora: "9:00", label: "OC #102", estado: "listo" },
            { hora: "9:40", label: "OC #103", estado: "en_proceso" },
        ],
    },
    {
        responsable: "Lic. Gómez",
        area: "Ventas",
        slots: [
            { hora: "9:05", label: "Venta #88", estado: "listo" },
            { hora: "11:20", label: "Venta #90", estado: "te_necesita" },
        ],
    },
];

const INBOX: AgentInboxItem[] = [
    { id: "1", titulo: "Aprobar OC #104 del proveedor Guerra", subtitulo: "Aprobación pendiente", hora: "hace 2h", destacado: true },
    { id: "2", titulo: "Mover cita de las 9:40 a 10:15", subtitulo: "Agente reasignó", hora: "hace 2h" },
];

export default function DashboardPage() {
    return (
        <Suspense fallback={<DashboardPageSkeleton />}>
            <DashboardContent />
        </Suspense>
    );
}

async function DashboardContent() {
    // Obligatorio en Next 16 con cacheComponents: true
    await connection();

    const { profile } = await getSession();
    const stats = await getDashboardStats();

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h1 className="font-[family-name:var(--font-heading)] text-2xl font-semibold text-titles">
                        Buenos días, {profile?.full_name?.split(" ")[0] ?? "Usuario"}
                    </h1>
                    <p className="mt-1 text-sm text-muted">
                        Aquí está el resumen de tus operaciones de hoy.
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-text hover:bg-input"
                    >
                        Workspace actual
                    </button>
                    <button
                        type="button"
                        className="flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-text hover:bg-input"
                    >
                        Lun, 23 nov
                    </button>
                </div>
            </header>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="space-y-6">
                    <ReadinessCard stats={stats} />
                    <ProviderSchedule rows={SCHEDULE} />
                </div>
                <div className="space-y-6">
                    <AgentInbox items={INBOX} />
                    <AskPanel productName="SIGA" />
                </div>
            </div>
        </div>
    );
}

// Componente de carga local por si el Suspense de la página se activa
function DashboardSkeleton() {
    return (
        <div className="space-y-6">
            <div className="h-8 w-56 animate-pulse rounded-md bg-input" />
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="h-64 animate-pulse rounded-2xl bg-input" />
                <div className="h-64 animate-pulse rounded-2xl bg-input" />
            </div>
        </div>
    );
}