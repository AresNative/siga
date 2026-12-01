// components/dashboard/activity-inbox.tsx
export interface ActivityItem {
    id: string;
    titulo: string;
    subtitulo: string;
    hora: string;
}

export function ActivityInbox({ items }: { items: ActivityItem[] }) {
    if (items.length === 0) {
        return <p className="py-6 text-center text-sm text-muted">Sin actividad reciente.</p>;
    }
    return (
        <ul className="space-y-3">
            {items.map((item) => (
                <li key={item.id} className="flex items-start gap-3">
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-text">{item.titulo}</p>
                        <p className="truncate text-xs text-muted">{item.subtitulo}</p>
                    </div>
                    <span className="shrink-0 text-xs text-muted">{item.hora}</span>
                </li>
            ))}
        </ul>
    );
}