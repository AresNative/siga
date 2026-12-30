// components/dashboard/dashboard-skeletons.tsx
import { Skeleton } from "@/components/ui/skeleton";

export function KpiPillSkeleton() {
    return (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
            <Skeleton className="h-10 w-10 rounded-full" />
            <div className="space-y-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-4 w-24" />
            </div>
        </div>
    );
}

export function ProgressDonutSkeleton({ size = 160 }: { size?: number }) {
    return (
        <div className="flex flex-col items-center gap-2">
            <Skeleton
                className="rounded-full"
                style={{ width: size, height: size }}
            />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-3 w-16" />
        </div>
    );
}

export function ActivityInboxSkeleton({ rows = 4 }: { rows?: number }) {
    return (
        <div className="space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-start gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-3 w-1/2" />
                    </div>
                    <Skeleton className="h-3 w-12" />
                </div>
            ))}
        </div>
    );
}

export function ScheduleTableSkeleton({ rows = 5 }: { rows?: number }) {
    return (
        <div className="space-y-3">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16" />
                </div>
            ))}
        </div>
    );
}

/** Esqueleto completo de la página de dashboard */
export function DashboardPageSkeleton() {
    return (
        <div className="space-y-6 p-6">
            {/* Cabecera */}
            <div className="space-y-2">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-4 w-72" />
            </div>

            {/* KPIs */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiPillSkeleton />
                <KpiPillSkeleton />
                <KpiPillSkeleton />
                <KpiPillSkeleton />
            </div>

            {/* Donut + actividad */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <ProgressDonutSkeleton />
                </div>
                <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                    <Skeleton className="mb-4 h-6 w-32" />
                    <ActivityInboxSkeleton />
                </div>
            </div>

            {/* Tabla de agenda */}
            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-6">
                <Skeleton className="mb-4 h-6 w-40" />
                <ScheduleTableSkeleton />
            </div>
        </div>
    );
}