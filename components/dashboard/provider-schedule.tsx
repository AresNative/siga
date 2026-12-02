export type SlotEstado = "listo" | "en_proceso" | "te_necesita" | "en_riesgo";

const ESTADO_STYLE: Record<SlotEstado, string> = {
    listo: "bg-success/15 text-success",
    en_proceso: "bg-accent-soft text-accent-fg",
    te_necesita: "bg-info/15 text-info",
    en_riesgo: "bg-warning/15 text-warning",
};

const ESTADO_LABEL: Record<SlotEstado, string> = {
    listo: "Listo",
    en_proceso: "En proceso",
    te_necesita: "Te necesita",
    en_riesgo: "En riesgo",
};

export interface ScheduleSlot {
    hora: string;
    label: string;
    estado: SlotEstado;
}

export interface ScheduleRow {
    responsable: string;
    area: string;
    slots: ScheduleSlot[];
}

export function ProviderSchedule({ rows }: { rows: ScheduleRow[] }) {
    return (
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                    <h2 className="text-base font-semibold text-titles">Agenda del equipo</h2>
                    <p className="mt-0.5 text-xs text-muted">
                        Todo el equipo, semana del 23 nov al 27 dic.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs">
                    <Legend estado="listo" />
                    <Legend estado="en_proceso" />
                    <Legend estado="te_necesita" />
                    <Legend estado="en_riesgo" />
                    <button
                        type="button"
                        className="rounded-full border border-border bg-bg/60 px-3 py-1 text-muted hover:text-text"
                    >
                        6 de 14 responsables ▾
                    </button>
                </div>
            </div>

            <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                    <thead>
                        <tr className="text-left text-[11px] uppercase tracking-wide text-muted">
                            <th className="w-56 pb-2">Responsable</th>
                            <th className="pb-2">Agenda</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row) => (
                            <tr key={row.responsable} className="border-t border-border align-top">
                                <td className="py-3 pr-4">
                                    <div className="flex items-center gap-3">
                                        <span className="flex size-8 items-center justify-center rounded-full bg-input text-xs font-medium text-text">
                                            {row.responsable[0]}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate font-medium text-text">{row.responsable}</p>
                                            <p className="truncate text-xs text-muted">{row.area}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="py-3">
                                    <div className="flex flex-wrap gap-2">
                                        {row.slots.map((slot) => (
                                            <span
                                                key={`${row.responsable}-${slot.hora}`}
                                                title={`${ESTADO_LABEL[slot.estado]} · ${slot.hora}`}
                                                className={`rounded-md px-2.5 py-1 text-xs font-medium ${ESTADO_STYLE[slot.estado]}`}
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

            <div className="mt-4 flex items-center justify-between text-xs text-muted">
                <span>
                    Mostrando 6 de 14 responsables, 8:00 a 12:00. 3 tareas te necesitan y 3 están en riesgo.
                </span>
                <a href="/agenda" className="font-medium text-accent-fg hover:underline">
                    Abrir agenda completa →
                </a>
            </div>
        </section>
    );
}

function Legend({ estado }: { estado: SlotEstado }) {
    return (
        <span className="flex items-center gap-1.5 text-muted">
            <span className={`inline-block size-2 rounded-full ${ESTADO_STYLE[estado]}`} />
            {ESTADO_LABEL[estado]}
        </span>
    );
}