"use client";

import { CheckCircle2, UserCog, AlertTriangle, Clock } from "lucide-react";
import { ProgressDonut } from "./progress-donut";
import { StatusKpiCard } from "./status-kpi-card";
import type { DashboardStats } from "@/lib/dashboard/queries";

const TABS = ["Hoy", "Mañana", "Esta semana"] as const;

export function ReadinessCard({ stats }: { stats: DashboardStats }) {
    // Simulamos un porcentaje basado en las órdenes recibidas vs totales
    const totalOrdenes = stats.ordenesBorrador + stats.ordenesPendientes + stats.ordenesRecibidas + stats.ordenesCanceladas;
    const progreso = totalOrdenes === 0 ? 100 : Math.round((stats.ordenesRecibidas / totalOrdenes) * 100);

    return (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <h2 className="text-base font-semibold text-titles">Estado general</h2>
                    <p className="mt-0.5 text-xs text-muted">
                        Resumen de compras y proveedores en tiempo real.
                    </p>
                </div>
                <div className="flex gap-1 rounded-full border border-border bg-bg/60 p-0.5 text-xs">
                    {TABS.map((t, i) => (
                        <button
                            key={t}
                            type="button"
                            className={`rounded-full px-3 py-1 font-medium transition-colors ${i === 0 ? "bg-card text-text shadow-sm" : "text-muted hover:text-text"
                                }`}
                        >
                            {t}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mt-6 flex flex-col items-center gap-6 md:flex-row md:items-stretch">
                <div className="flex shrink-0 items-center justify-center md:w-48">
                    <ProgressDonut value={progreso} label="órdenes listas" />
                </div>
                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                    <StatusKpiCard
                        icon={CheckCircle2}
                        label="Recibidas"
                        value={stats.ordenesRecibidas}
                        description={`De ${totalOrdenes} órdenes totales.`}
                        tone="success"
                    />
                    <StatusKpiCard
                        icon={UserCog}
                        label="Enviadas"
                        value={stats.ordenesPendientes}
                        description="Esperando recepción."
                        tone="accent"
                    />
                    <StatusKpiCard
                        icon={Clock}
                        label="Borradores"
                        value={stats.ordenesBorrador}
                        description="Órdenes sin enviar."
                        action={{ label: "Revisar" }}
                        tone="info"
                    />
                    <StatusKpiCard
                        icon={AlertTriangle}
                        label="Canceladas"
                        value={stats.ordenesCanceladas}
                        description={`${stats.proveedores} proveedores activos.`}
                        tone="warning"
                    />
                </div>
            </div>
        </section>
    );
}