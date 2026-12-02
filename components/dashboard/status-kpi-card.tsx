import type { LucideIcon } from "lucide-react";

const TONE = {
    success: { circle: "bg-success/15", icon: "text-success" },
    accent: { circle: "bg-accent-soft", icon: "text-accent-fg" },
    info: { circle: "bg-info/15", icon: "text-info" },
    warning: { circle: "bg-warning/15", icon: "text-warning" },
    danger: { circle: "bg-danger/15", icon: "text-danger" },
} as const;

export interface StatusKpiCardProps {
    icon: LucideIcon;
    label: string;
    value: number | string;
    description: string;
    action?: { label: string; href?: string };
    tone?: keyof typeof TONE;
}

export function StatusKpiCard({
    icon: Icon,
    label,
    value,
    description,
    action,
    tone = "accent",
}: StatusKpiCardProps) {
    const t = TONE[tone];
    return (
        <div className="flex items-start gap-3 rounded-lg border border-border bg-bg/40 p-4">
            <span className={`flex size-9 shrink-0 items-center justify-center rounded-full ${t.circle}`}>
                <Icon className={`size-4 ${t.icon}`} />
            </span>
            <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                    <p className="text-sm font-semibold text-text">{label}</p>
                    <p className="text-2xl font-semibold tabular-nums text-text">{value}</p>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                    {description}
                    {action && (
                        <>
                            {" "}
                            <a
                                href={action.href ?? "#"}
                                className="font-medium text-accent-fg underline-offset-2 hover:underline"
                            >
                                {action.label}
                            </a>
                        </>
                    )}
                </p>
            </div>
        </div>
    );
}