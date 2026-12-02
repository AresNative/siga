export default function DashboardLoading() {
    return (
        <div className="space-y-6">
            {/* Welcome header */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                    <Skeleton className="h-7 w-56" />
                    <Skeleton className="h-4 w-96 max-w-full" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-8 w-40 rounded-full" />
                    <Skeleton className="h-8 w-28 rounded-full" />
                </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
                <div className="space-y-6">
                    {/* Readiness card skeleton */}
                    <div className="rounded-2xl border border-border bg-card p-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-40" />
                                <Skeleton className="h-3 w-64" />
                            </div>
                            <Skeleton className="h-6 w-48 rounded-full" />
                        </div>
                        <div className="mt-6 flex flex-col gap-6 md:flex-row">
                            <Skeleton className="mx-auto size-40 rounded-full md:mx-0" />
                            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
                                {Array.from({ length: 4 }).map((_, i) => (
                                    <div key={i} className="rounded-lg border border-border p-4">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <Skeleton className="size-9 rounded-full" />
                                                <Skeleton className="h-3.5 w-20" />
                                            </div>
                                            <Skeleton className="h-6 w-10" />
                                        </div>
                                        <Skeleton className="mt-3 h-3 w-4/5" />
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Schedule skeleton */}
                    <div className="rounded-2xl border border-border bg-card p-6">
                        <div className="flex items-center justify-between">
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-48" />
                                <Skeleton className="h-3 w-72 max-w-full" />
                            </div>
                            <Skeleton className="h-6 w-56 rounded-full" />
                        </div>
                        <div className="mt-6 space-y-3">
                            {Array.from({ length: 4 }).map((_, i) => (
                                <div key={i} className="flex items-center gap-4 border-t border-border pt-3">
                                    <div className="flex w-56 items-center gap-3">
                                        <Skeleton className="size-8 rounded-full" />
                                        <div className="space-y-1.5">
                                            <Skeleton className="h-3.5 w-28" />
                                            <Skeleton className="h-3 w-20" />
                                        </div>
                                    </div>
                                    <div className="flex flex-1 flex-wrap gap-2">
                                        <Skeleton className="h-6 w-24 rounded-md" />
                                        <Skeleton className="h-6 w-28 rounded-md" />
                                        <Skeleton className="h-6 w-20 rounded-md" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    {/* Inbox skeleton */}
                    <div className="rounded-2xl border border-border bg-card p-5">
                        <div className="flex items-center justify-between">
                            <Skeleton className="h-4 w-40" />
                            <Skeleton className="h-3 w-12" />
                        </div>
                        <Skeleton className="mt-2 h-3 w-56" />
                        <ul className="mt-4 space-y-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <li key={i} className="flex items-center gap-3">
                                    <Skeleton className="size-8 rounded-full" />
                                    <div className="flex-1 space-y-1.5">
                                        <Skeleton className="h-3.5 w-3/4" />
                                        <Skeleton className="h-3 w-1/2" />
                                    </div>
                                    <Skeleton className="h-4 w-10 rounded-full" />
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Ask panel skeleton */}
                    <div className="rounded-2xl border border-accent/20 bg-accent-soft/30 p-5">
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="mt-2 h-3 w-full" />
                        <Skeleton className="mt-1 h-3 w-4/5" />
                        <div className="mt-4 space-y-1.5">
                            {Array.from({ length: 3 }).map((_, i) => (
                                <Skeleton key={i} className="h-7 w-full rounded-full" />
                            ))}
                        </div>
                        <Skeleton className="mt-4 h-10 w-full rounded-full" />
                    </div>
                </div>
            </div>
        </div>
    );
}

function Skeleton({ className = "" }: { className?: string }) {
    return (
        <div
            className={`animate-pulse rounded-md bg-input ${className}`}
            aria-hidden
        />
    );
}