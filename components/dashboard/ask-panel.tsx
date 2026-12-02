import { Sparkles, Send } from "lucide-react";

const PROMPTS = [
    "¿Qué está en riesgo esta mañana?",
    "Redactar respuesta a Juan.",
    "Buscar el plan del Dr. Liu de la última visita.",
    "Marcar la visita de mañana 10:30 como urgente.",
];

export function AskPanel({ productName }: { productName: string }) {
    return (
        <section className="rounded-2xl border border-accent/20 bg-accent-soft/50 p-5">
            <div className="flex items-center gap-2">
                <Sparkles className="size-4 text-accent-fg" />
                <h2 className="text-sm font-semibold text-accent-fg">Preguntar a {productName}</h2>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-text/70">
                Consulta tareas y toma decisiones. Puedo buscar, redactar o mover cosas por ti.
            </p>

            <ul className="mt-4 space-y-1.5">
                {PROMPTS.map((p) => (
                    <li key={p}>
                        <button
                            type="button"
                            className="w-full rounded-full bg-card/70 px-3 py-1.5 text-left text-xs text-text transition-colors hover:bg-card"
                        >
                            {p}
                        </button>
                    </li>
                ))}
            </ul>

            <form className="mt-4 flex items-center gap-2 rounded-full border border-border bg-card px-3 py-2">
                <input
                    placeholder={`Preguntar a ${productName}…`}
                    className="flex-1 bg-transparent text-sm text-text outline-none placeholder:text-muted"
                />
                <button
                    type="submit"
                    aria-label="Enviar"
                    className="flex size-7 items-center justify-center rounded-full bg-primary text-primary-contrast"
                >
                    <Send className="size-3.5" />
                </button>
            </form>
        </section>
    );
}