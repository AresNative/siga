import { Skeleton } from "@/components/ui/skeleton"; // tu componente base

export default function TableroLoading() {
    return (
        <div className="p-6">
            <Skeleton className="mb-4 h-8 w-64" />
            <div className="grid grid-cols-5 gap-4">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="rounded-xl border border-border bg-card/50 p-2">
                        <Skeleton className="mb-2 h-6 w-24 rounded-t-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-20 w-full rounded-lg" />
                            <Skeleton className="h-20 w-full rounded-lg" />
                            <Skeleton className="h-20 w-full rounded-lg" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}