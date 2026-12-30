"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
    ChevronLeft, ChevronRight, Clock, Plus, Trash2, Users, Video, X,
} from "lucide-react";
import { deleteReunionAction, saveReunionAction } from "@/lib/reuniones/actions";
import { TIPOS, type Reunion, type TipoReunion } from "@/lib/reuniones/types";

const H0 = 7;   // primera hora visible
const H1 = 21;  // última hora (exclusiva)
const ROW = 56; // px por hora
const HOURS = Array.from({ length: H1 - H0 }, (_, i) => H0 + i);

const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const hm = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const fmtHour = (h: number) => `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
const mins = (d: Date) => d.getHours() * 60 + d.getMinutes();
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

type Draft = {
    id?: string; titulo: string; descripcion: string; fecha: string;
    inicio: string; fin: string; tipo: TipoReunion; enlace: string; asistentes: string;
};

/** Reparte reuniones que se traslapan en columnas lado a lado. */
function layoutDay(evs: Reunion[]) {
    const items = [...evs]
        .sort((a, b) => +new Date(a.inicio) - +new Date(b.inicio))
        .map((ev) => ({ ev, s: +new Date(ev.inicio), e: +new Date(ev.fin), col: 0, cols: 1 }));
    let cluster: typeof items = [];
    let end = 0;
    const flush = () => {
        if (!cluster.length) return;
        const n = Math.max(...cluster.map((i) => i.col)) + 1;
        cluster.forEach((i) => (i.cols = n));
        cluster = [];
    };
    for (const it of items) {
        if (cluster.length && it.s >= end) flush();
        const used = new Set(cluster.filter((c) => c.e > it.s).map((c) => c.col));
        let c = 0;
        while (used.has(c)) c++;
        it.col = c;
        cluster.push(it);
        end = Math.max(end, it.e);
    }
    flush();
    return items;
}

export function ReunionesClient({
    weekStart, selected, reuniones, proximas,
}: {
    weekStart: string; selected: string; reuniones: Reunion[]; proximas: Reunion[];
}) {
    const router = useRouter();
    const [pending, start] = useTransition();
    const [now, setNow] = useState<Date | null>(null);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [miniMonth, setMiniMonth] = useState(() => parseYmd(selected));

    useEffect(() => {
        setNow(new Date());
        const t = setInterval(() => setNow(new Date()), 60_000);
        return () => clearInterval(t);
    }, []);

    const monday = parseYmd(weekStart);
    const days = Array.from({ length: 7 }, (_, i) => addDays(monday, i));
    const todayStr = now ? ymd(now) : null;

    const byDay = useMemo(() => {
        const map = new Map<string, Reunion[]>();
        for (const r of reuniones) {
            const k = ymd(new Date(r.inicio));
            map.set(k, [...(map.get(k) ?? []), r]);
        }
        return map;
    }, [reuniones]);

    const fmtRange = new Intl.DateTimeFormat("es-MX", { month: "long", year: "numeric" });

    /* ───────── panel ───────── */
    const openNew = (day: Date, startMin: number) => {
        const h = Math.floor(startMin / 60), m = startMin % 60;
        setError(null);
        setDraft({
            titulo: "", descripcion: "", fecha: ymd(day),
            inicio: `${pad(h)}:${pad(m)}`, fin: `${pad(Math.min(h + 1, 23))}:${pad(m)}`,
            tipo: "interna", enlace: "", asistentes: "",
        });
    };

    const openEdit = (r: Reunion) => {
        const i = new Date(r.inicio), f = new Date(r.fin);
        setError(null);
        setDraft({
            id: r.id, titulo: r.titulo, descripcion: r.descripcion ?? "", fecha: ymd(i),
            inicio: hm(i), fin: hm(f), tipo: r.tipo, enlace: r.enlace ?? "",
            asistentes: r.asistentes.join(", "),
        });
    };

    const submit = () => {
        if (!draft) return;
        const ini = new Date(`${draft.fecha}T${draft.inicio}`);
        const fin = new Date(`${draft.fecha}T${draft.fin}`);
        if (isNaN(+ini) || isNaN(+fin)) return setError("Fecha u hora inválida");
        setError(null);
        start(async () => {
            const res = await saveReunionAction({
                id: draft.id,
                titulo: draft.titulo,
                descripcion: draft.descripcion || undefined,
                inicio: ini.toISOString(),
                fin: fin.toISOString(),
                tipo: draft.tipo,
                enlace: draft.enlace,
                asistentes: draft.asistentes.split(",").map((s) => s.trim()).filter(Boolean),
            });
            if (res.error) return setError(res.error);
            setDraft(null);
            router.refresh();
        });
    };

    const remove = () => {
        if (!draft?.id) return;
        start(async () => {
            const res = await deleteReunionAction(draft.id!);
            if (res.error) return setError(res.error);
            setDraft(null);
            router.refresh();
        });
    };

    const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
        setDraft((d) => (d ? { ...d, [k]: v } : d));

    /* ───────── mini calendario ───────── */
    const first = new Date(miniMonth.getFullYear(), miniMonth.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7;
    const miniCells = Array.from({ length: 42 }, (_, i) => addDays(first, i - offset));

    const input =
        "w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-accent";

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-semibold">Reuniones</h1>
                    <p className="text-sm text-muted">Agenda y da seguimiento a las reuniones de tu equipo</p>
                </div>
                <button
                    onClick={() => openNew(now ?? new Date(), Math.max(H0 * 60, (now ? mins(now) : 9 * 60) - (now ? mins(now) % 30 : 0) + 30))}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-contrast"
                >
                    <Plus className="size-4" /> Agendar reunión
                </button>
            </header>

            <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
                {/* ───── columna izquierda ───── */}
                <div className="space-y-6">
                    <section className="rounded-2xl border border-border bg-card p-4">
                        <div className="mb-3 flex items-center justify-between">
                            <h2 className="text-sm font-semibold">{cap(fmtRange.format(miniMonth))}</h2>
                            <div className="flex gap-1">
                                <button aria-label="Mes anterior" className="rounded-full p-1 hover:bg-accent-soft"
                                    onClick={() => setMiniMonth(new Date(miniMonth.getFullYear(), miniMonth.getMonth() - 1, 1))}>
                                    <ChevronLeft className="size-4" />
                                </button>
                                <button aria-label="Mes siguiente" className="rounded-full p-1 hover:bg-accent-soft"
                                    onClick={() => setMiniMonth(new Date(miniMonth.getFullYear(), miniMonth.getMonth() + 1, 1))}>
                                    <ChevronRight className="size-4" />
                                </button>
                            </div>
                        </div>
                        <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] text-muted">
                            {["L", "M", "X", "J", "V", "S", "D"].map((d) => <span key={d}>{d}</span>)}
                            {miniCells.map((d) => {
                                const k = ymd(d);
                                const inMonth = d.getMonth() === miniMonth.getMonth();
                                const isSel = k === selected;
                                const isToday = k === todayStr;
                                return (
                                    <Link key={k} href={`/reuniones?d=${k}`} scroll={false}
                                        className={`mx-auto flex size-8 items-center justify-center rounded-full text-xs transition-colors ${isSel ? "bg-accent text-white"
                                                : isToday ? "bg-accent-soft font-semibold text-accent-fg"
                                                    : inMonth ? "text-text hover:bg-accent-soft" : "text-muted/50 hover:bg-accent-soft"
                                            }`}>
                                        {d.getDate()}
                                    </Link>
                                );
                            })}
                        </div>
                    </section>

                    <section className="rounded-2xl border border-border bg-card p-4">
                        <h2 className="mb-3 text-sm font-semibold">Próximas reuniones</h2>
                        {proximas.length === 0 ? (
                            <p className="py-4 text-center text-sm text-muted">Sin reuniones próximas</p>
                        ) : (
                            <ul className="space-y-2">
                                {proximas.map((r) => {
                                    const i = new Date(r.inicio);
                                    return (
                                        <li key={r.id}>
                                            <button onClick={() => openEdit(r)}
                                                className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-accent-soft">
                                                <span className={`flex size-10 shrink-0 flex-col items-center justify-center rounded-lg border text-[10px] leading-tight ${TIPOS[r.tipo].cls}`}>
                                                    <b className="text-sm">{i.getDate()}</b>
                                                    {i.toLocaleDateString("es-MX", { month: "short" })}
                                                </span>
                                                <span className="min-w-0 flex-1">
                                                    <span className="block truncate text-sm font-medium">{r.titulo}</span>
                                                    <span className="flex items-center gap-1 text-xs text-muted">
                                                        <Clock className="size-3" /> {hm(i)} – {hm(new Date(r.fin))}
                                                    </span>
                                                </span>
                                                {r.enlace && <Video className="size-4 shrink-0 text-accent-fg" />}
                                            </button>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </section>
                </div>

                {/* ───── calendario semanal ───── */}
                <section className="min-w-0 rounded-2xl border border-border bg-card">
                    <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
                        <h2 className="mr-2 text-lg font-semibold">{cap(fmtRange.format(addDays(monday, 3)))}</h2>
                        <Link href="/reuniones" scroll={false}
                            className="rounded-lg border border-border px-3 py-1 text-xs font-medium hover:bg-accent-soft">Hoy</Link>
                        <Link href={`/reuniones?d=${ymd(addDays(monday, -7))}`} scroll={false} aria-label="Semana anterior"
                            className="rounded-full p-1.5 hover:bg-accent-soft"><ChevronLeft className="size-4" /></Link>
                        <Link href={`/reuniones?d=${ymd(addDays(monday, 7))}`} scroll={false} aria-label="Semana siguiente"
                            className="rounded-full p-1.5 hover:bg-accent-soft"><ChevronRight className="size-4" /></Link>
                        <div className="ml-auto hidden gap-3 text-xs text-muted sm:flex">
                            {Object.entries(TIPOS).map(([k, v]) => (
                                <span key={k} className="flex items-center gap-1.5">
                                    <i className={`size-2.5 rounded-full border ${v.cls}`} /> {v.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <div className="min-w-[760px]">
                            {/* encabezado de días */}
                            <div className="grid grid-cols-[56px_repeat(7,1fr)] border-b border-border">
                                <span />
                                {days.map((d) => {
                                    const isToday = ymd(d) === todayStr;
                                    return (
                                        <div key={ymd(d)} className="py-2 text-center">
                                            <span className="block text-[11px] uppercase text-muted">
                                                {d.toLocaleDateString("es-MX", { weekday: "short" })}
                                            </span>
                                            <span className={`mx-auto mt-0.5 flex h-7 w-9 items-center justify-center rounded-lg text-sm font-semibold ${isToday ? "bg-accent text-white" : ""}`}>
                                                {d.getDate()}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* cuadrícula */}
                            <div className="grid grid-cols-[56px_repeat(7,1fr)]">
                                <div>
                                    {HOURS.map((h) => (
                                        <div key={h} style={{ height: ROW }} className="pr-2 text-right text-[11px] text-muted">
                                            <span className="relative -top-2">{fmtHour(h)}</span>
                                        </div>
                                    ))}
                                </div>

                                {days.map((d) => {
                                    const k = ymd(d);
                                    const laid = layoutDay(byDay.get(k) ?? []);
                                    return (
                                        <div key={k}
                                            style={{ height: HOURS.length * ROW }}
                                            className="relative cursor-pointer border-l border-border"
                                            onClick={(e) => {
                                                if (e.target !== e.currentTarget) return;
                                                const m = Math.floor(((e.nativeEvent.offsetY / ROW) * 60) / 30) * 30 + H0 * 60;
                                                openNew(d, m);
                                            }}>
                                            {HOURS.map((h, i) => (
                                                <div key={h} style={{ top: i * ROW }}
                                                    className="pointer-events-none absolute inset-x-0 border-t border-border/60" />
                                            ))}

                                            {k === todayStr && now && mins(now) >= H0 * 60 && mins(now) < H1 * 60 && (
                                                <div style={{ top: ((mins(now) - H0 * 60) / 60) * ROW }}
                                                    className="pointer-events-none absolute inset-x-0 z-10 border-t-2 border-danger">
                                                    <i className="absolute -left-1 -top-1.5 size-2.5 rounded-full bg-danger" />
                                                </div>
                                            )}

                                            {laid.map(({ ev, col, cols }) => {
                                                const i = new Date(ev.inicio), f = new Date(ev.fin);
                                                const top = Math.max(0, ((mins(i) - H0 * 60) / 60) * ROW);
                                                const h = Math.max(26, ((mins(f) - mins(i)) / 60) * ROW - 2);
                                                if (mins(i) >= H1 * 60 || mins(f) <= H0 * 60) return null;
                                                return (
                                                    <button key={ev.id}
                                                        onClick={() => openEdit(ev)}
                                                        style={{
                                                            top, height: h,
                                                            left: `calc(${(col / cols) * 100}% + 2px)`,
                                                            width: `calc(${100 / cols}% - 4px)`,
                                                        }}
                                                        className={`absolute z-[5] overflow-hidden rounded-lg border px-2 py-1 text-left text-[11px] leading-tight shadow-sm transition-transform hover:-translate-y-px ${TIPOS[ev.tipo].cls}`}>
                                                        <b className="block truncate text-xs">{ev.titulo}</b>
                                                        <span className="opacity-80">{hm(i)} – {hm(f)}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </section>
            </div>

            {/* ───── panel de reunión ───── */}
            <AnimatePresence>
                {draft && (
                    <motion.aside
                        role="dialog" aria-label={draft.id ? "Editar reunión" : "Nueva reunión"}
                        initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="fixed inset-x-3 bottom-20 z-40 max-h-[80vh] overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl md:inset-x-auto md:bottom-6 md:right-6 md:w-[360px]">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="font-semibold">{draft.id ? "Editar reunión" : "Nueva reunión"}</h3>
                            <button onClick={() => setDraft(null)} aria-label="Cerrar" className="rounded-full p-1 hover:bg-accent-soft">
                                <X className="size-4" />
                            </button>
                        </div>

                        <div className="space-y-3">
                            <input className={input} placeholder="Título" value={draft.titulo}
                                onChange={(e) => set("titulo", e.target.value)} autoFocus />
                            <textarea className={input} rows={2} placeholder="Descripción (opcional)"
                                value={draft.descripcion} onChange={(e) => set("descripcion", e.target.value)} />

                            <div className="grid grid-cols-3 gap-2">
                                <input type="date" aria-label="Fecha" className={`${input} col-span-3`}
                                    value={draft.fecha} onChange={(e) => set("fecha", e.target.value)} />
                                <input type="time" aria-label="Inicio" className={`${input} col-span-1.5`}
                                    value={draft.inicio} onChange={(e) => set("inicio", e.target.value)} />
                                <input type="time" aria-label="Fin" className={`${input} col-span-1.5`}
                                    value={draft.fin} onChange={(e) => set("fin", e.target.value)} />
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {(Object.keys(TIPOS) as TipoReunion[]).map((t) => (
                                    <button key={t} type="button" onClick={() => set("tipo", t)}
                                        className={`rounded-full border px-3 py-1 text-xs ${TIPOS[t].cls} ${draft.tipo === t ? "ring-2 ring-accent" : "opacity-60"}`}>
                                        {TIPOS[t].label}
                                    </button>
                                ))}
                            </div>

                            <label className="flex items-center gap-2 text-muted">
                                <Video className="size-4 shrink-0" />
                                <input className={input} placeholder="Enlace de videollamada" value={draft.enlace}
                                    onChange={(e) => set("enlace", e.target.value)} />
                            </label>
                            <label className="flex items-center gap-2 text-muted">
                                <Users className="size-4 shrink-0" />
                                <input className={input} placeholder="Asistentes (separados por coma)" value={draft.asistentes}
                                    onChange={(e) => set("asistentes", e.target.value)} />
                            </label>

                            {error && <p role="alert" className="text-sm text-danger">{error}</p>}

                            <div className="flex items-center gap-2 pt-1">
                                {draft.id && (
                                    <button onClick={remove} disabled={pending} aria-label="Eliminar"
                                        className="rounded-lg p-2 text-danger hover:bg-accent-soft disabled:opacity-50">
                                        <Trash2 className="size-4" />
                                    </button>
                                )}
                                {draft.id && draft.enlace && (
                                    <a href={draft.enlace} target="_blank" rel="noreferrer"
                                        className="rounded-lg border border-border px-3 py-2 text-sm hover:bg-accent-soft">Unirse</a>
                                )}
                                <button onClick={() => setDraft(null)} className="ml-auto px-3 py-2 text-sm text-muted">Cancelar</button>
                                <button onClick={submit} disabled={pending}
                                    className="rounded-xl bg-accent px-5 py-2 text-sm font-medium text-white disabled:opacity-50">
                                    {pending ? "Guardando…" : "Guardar"}
                                </button>
                            </div>
                        </div>
                    </motion.aside>
                )}
            </AnimatePresence>
        </div>
    );
}