// components/ui/skeleton.tsx

export function Skeleton({
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={`animate-pulse rounded-md bg-[var(--border)] ${className ?? ""}`}
            aria-hidden="true"
            {...props}
        />
    );
}