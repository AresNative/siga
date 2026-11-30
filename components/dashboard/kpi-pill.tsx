// components/dashboard/kpi-pill.tsx
import type { LucideIcon } from "lucide-react";

const TONE = {
    success: "bg-success/15 text-success",
    warning: "bg-warning/15 text-warning",
    info: "bg-info/15 text-info",
    danger: "bg-danger/15 text-danger",
    accent: "bg-accent-soft text-accent-fg",
} as const;

export function KpiPill({
    icon: Icon,
    value,
    label,
    tone = "accent",
}: {
    icon: LucideIcon;
    value: number | string;
    label: string;
    tone?: keyof typeof TONE;
}) {
    return (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
            <span className={`flex size-9 items-center justify-center rounded-full ${TONE[tone]}`}>
                <Icon className="size-4" />
            </span>
            <div>
                <p className="text-lg font-semibold leading-none text-text">{value}</p>
                <p className="mt-1 text-xs text-muted">{label}</p>
            </div>
        </div>
    );
}