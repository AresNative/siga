export interface AgentInboxItem {
    id: string;
    titulo: string;
    subtitulo: string;
    hora: string;
    destacado?: boolean;
}

export function AgentInbox({ items }: { items: AgentInboxItem[] }) {
    return (
        <section className="rounded-2xl border border-border bg-card p-5 shadow-sm">
            <header className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-titles">Bandeja de agentes</h2>
                <a href="/inbox" className="text-xs font-medium text-accent-fg hover:underline">
                    Ver todo
                </a>
            </header>
            <p className="mt-1 text-xs text-muted">Sugerencias de agentes a revisar esta semana.</p>

            <ul className="mt-4 space-y-3">
                {items.map((item) => (
                    <li key={item.id} className="flex items-start gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-input text-[11px] font-medium text-text">
                            {item.titulo[0]}
                        </span>
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-text">{item.titulo}</p>
                            <p className="truncate text-xs text-muted">{item.subtitulo}</p>
                        </div>
                        <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${item.destacado ? "bg-accent-soft text-accent-fg" : "text-muted"
                                }`}
                        >
                            {item.hora}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}