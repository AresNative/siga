import { Skeleton } from "@/components/ui/skeleton";

export default function EmpleadosLoading() {
    return (
        <div className="space-y-6 p-6">
            <Skeleton className="h-8 w-56" />
            <div className="space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-4 w-40" />
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-24" />
                    </div>
                ))}
            </div>
        </div>
    );
}