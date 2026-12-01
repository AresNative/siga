// components/dashboard/schedule-table.tsx
const ESTADO_STYLE = {
    listo: "bg-success/15 text-success",
    en_proceso: "bg-accent-soft text-accent-fg",
    te_necesita: "bg-info/15 text-info",
    riesgo: "bg-danger/15 text-danger",
} as const;

const ESTADO_LABEL = {
    listo: "Listo",
    en_proceso: "En proceso",
    te_necesita: "Te necesita",
    riesgo: "En riesgo",
} as const;

export interface ScheduleSlot {
    hora: string;
    estado: keyof typeof ESTADO_STYLE;
    label: string;
}

export interface ScheduleRow {
    responsable: string;
    area: string;
    slots: ScheduleSlot[];
}

export function ScheduleTable({ rows }: { rows: ScheduleRow[] }) {
    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
                <thead>
                    <tr className="text-left text-xs uppercase tracking-wide text-muted">
                        <th className="pb-2">Responsable</th>
                        <th className="pb-2">Área</th>
                        <th className="pb-2">Agenda</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row.responsable} className="border-t border-border">
                            <td className="py-3 font-medium text-text">{row.responsable}</td>
                            <td className="py-3 text-muted">{row.area}</td>
                            <td className="py-3">
                                <div className="flex flex-wrap gap-2">
                                    {row.slots.map((slot) => (
                                        <span
                                            key={slot.hora}
                                            title={`${ESTADO_LABEL[slot.estado]} · ${slot.hora}`}
                                            className={`rounded-full px-2.5 py-1 text-xs font-medium transition-transform duration-200 hover:-translate-y-px ${ESTADO_STYLE[slot.estado]}`}
                                        >
                                            {slot.hora} · {slot.label}
                                        </span>
                                    ))}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}