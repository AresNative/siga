"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { SprintForm } from "./sprint-form";
import { TareaForm } from "./tarea-form";
import {
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
    closestCorners,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { createClient } from "@/lib/supabase/client";
import { moveTareaAction } from "@/lib/proyectos/actions";
import { ESTADOS_TAREA, type EstadoTarea, type Proyecto, type Sprint, type Tarea } from "@/lib/proyectos/types";

const COLUMNAS: EstadoTarea[] = ["backlog", "todo", "in_progress", "review", "done"];

export function TableroScrum({
    proyecto,
    sprints,
    tareasIniciales,
}: {
    proyecto: Proyecto;
    sprints: Sprint[];
    tareasIniciales: Tarea[];
}) {
    const router = useRouter();
    const [tareas, setTareas] = useState<Tarea[]>(tareasIniciales);
    const [activeId, setActiveId] = useState<string | null>(null);
    const supabase = createClient();

    const [showSprintForm, setShowSprintForm] = useState(false);
    const [showTareaForm, setShowTareaForm] = useState(false);
    const [columnaTarea, setColumnaTarea] = useState<EstadoTarea>("backlog");

    // ─── Realtime: escuchar cambios en tareas ────────────────
    useEffect(() => {
        const channel = supabase
            .channel(`tareas-proyecto-${proyecto.id}`)
            .on(
                "postgres_changes",
                {
                    event: "*",
                    schema: "public",
                    table: "tareas",
                    filter: `proyecto_id=eq.${proyecto.id}`,
                },
                (payload) => {
                    if (payload.eventType === "INSERT") {
                        setTareas((prev) => [...prev, payload.new as Tarea]);
                    } else if (payload.eventType === "UPDATE") {
                        setTareas((prev) =>
                            prev.map((t) => (t.id === payload.new.id ? (payload.new as Tarea) : t))
                        );
                    } else if (payload.eventType === "DELETE") {
                        setTareas((prev) => prev.filter((t) => t.id !== payload.old.id));
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [proyecto.id, supabase]);

    // ─── Agrupar tareas por estado ───────────────────────────
    const tareasPorEstado = useMemo(() => {
        const map: Record<EstadoTarea, Tarea[]> = {
            backlog: [],
            todo: [],
            in_progress: [],
            review: [],
            done: [],
        };
        for (const t of tareas) {
            map[t.estado].push(t);
        }
        for (const estado of COLUMNAS) {
            map[estado].sort((a, b) => a.posicion - b.posicion);
        }
        return map;
    }, [tareas]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
    );

    const handleDragStart = (event: any) => {
        setActiveId(event.active.id);
    };

    const handleDragEnd = async (event: any) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over || active.id === over.id) return;

        const tareaId = active.id as string;
        const tarea = tareas.find((t) => t.id === tareaId);
        if (!tarea) return;

        const nuevoEstado = over.data.current?.estado as EstadoTarea | undefined;
        if (!nuevoEstado || nuevoEstado === tarea.estado) return;

        const tareasDestino = tareasPorEstado[nuevoEstado];
        const nuevaPosicion =
            tareasDestino.length > 0 ? tareasDestino[tareasDestino.length - 1].posicion + 1 : 1;

        setTareas((prev) =>
            prev.map((t) =>
                t.id === tareaId ? { ...t, estado: nuevoEstado, posicion: nuevaPosicion } : t
            )
        );

        const res = await moveTareaAction(tareaId, nuevoEstado, nuevaPosicion, proyecto.id);
        if (res.error) {
            setTareas((prev) =>
                prev.map((t) =>
                    t.id === tareaId ? { ...t, estado: tarea.estado, posicion: tarea.posicion } : t
                )
            );
        } else {
            router.refresh();
        }
    };

    const openTareaForm = (estado: EstadoTarea) => {
        setColumnaTarea(estado);
        setShowTareaForm(true);
    };

    return (
        <div className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h1 className="text-2xl font-semibold">{proyecto.nombre}</h1>
                    {proyecto.descripcion && (
                        <p className="text-sm text-muted">{proyecto.descripcion}</p>
                    )}
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setShowSprintForm(true)}
                        className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-accent-soft"
                    >
                        + Nuevo sprint
                    </button>
                    <button
                        type="button"
                        onClick={() => openTareaForm("backlog")}
                        className="rounded-xl bg-accent px-4 py-1.5 text-sm font-medium text-white"
                    >
                        + Nueva tarea
                    </button>
                </div>
            </div>

            {sprints.length > 0 && (
                <div className="mb-4 flex flex-wrap gap-2 text-xs">
                    {sprints.map((s) => (
                        <span
                            key={s.id}
                            className="rounded-full border border-border px-2 py-0.5 text-muted"
                        >
                            {s.nombre} · {s.estado}
                        </span>
                    ))}
                </div>
            )}

            <DndContext
                sensors={sensors}
                collisionDetection={closestCorners}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="grid grid-cols-5 gap-4">
                    {COLUMNAS.map((estado) => (
                        <Columna
                            key={estado}
                            estado={estado}
                            tareas={tareasPorEstado[estado]}
                            onAdd={openTareaForm}
                        />
                    ))}
                </div>
                <DragOverlay>
                    {activeId ? (
                        <TareaCard tarea={tareas.find((t) => t.id === activeId)!} />
                    ) : null}
                </DragOverlay>
            </DndContext>

            {/* Modal Sprint */}
            {showSprintForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setShowSprintForm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <SprintForm
                            proyectoId={proyecto.id}
                            onClose={() => {
                                setShowSprintForm(false);
                                router.refresh();
                            }}
                        />
                    </div>
                </div>
            )}

            {/* Modal Tarea */}
            {showTareaForm && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
                    onClick={() => setShowTareaForm(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <TareaForm
                            proyectoId={proyecto.id}
                            estadoInicial={columnaTarea}
                            onClose={() => {
                                setShowTareaForm(false);
                                router.refresh();
                            }}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

function Columna({
    estado,
    tareas,
    onAdd,
}: {
    estado: EstadoTarea;
    tareas: Tarea[];
    onAdd: (estado: EstadoTarea) => void;
}) {
    return (
        <div className="flex flex-col rounded-xl border border-border bg-card/50">
            <div className={`flex items-center justify-between rounded-t-xl px-3 py-2 text-sm font-semibold ${ESTADOS_TAREA[estado].color}`}>
                <span>
                    {ESTADOS_TAREA[estado].label} ({tareas.length})
                </span>
                <button
                    type="button"
                    onClick={() => onAdd(estado)}
                    aria-label={`Nueva tarea en ${ESTADOS_TAREA[estado].label}`}
                    className="rounded-full px-2 text-base leading-none hover:bg-black/10"
                >
                    +
                </button>
            </div>
            <SortableContext
                items={tareas.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
            >
                <div className="flex flex-1 flex-col gap-2 p-2">
                    {tareas.map((tarea) => (
                        <TareaSortable key={tarea.id} tarea={tarea} />
                    ))}
                    {tareas.length === 0 && (
                        <p className="py-6 text-center text-xs text-muted">Sin tareas</p>
                    )}
                </div>
            </SortableContext>
        </div>
    );
}

function TareaSortable({ tarea }: { tarea: Tarea }) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
        id: tarea.id,
        data: { estado: tarea.estado },
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            {...attributes}
            {...listeners}
            className="cursor-grab rounded-lg border border-border bg-card p-3 shadow-sm active:cursor-grabbing"
        >
            <TareaCard tarea={tarea} />
        </div>
    );
}

function TareaCard({ tarea }: { tarea: Tarea }) {
    return (
        <div>
            <p className="text-sm font-medium">{tarea.titulo}</p>
            {tarea.descripcion && (
                <p className="mt-1 text-xs text-muted line-clamp-2">{tarea.descripcion}</p>
            )}
            <div className="mt-2 flex items-center gap-2 text-xs">
                <span className="rounded-full bg-accent-soft px-2 py-0.5">{tarea.prioridad}</span>
                {tarea.story_points > 0 && <span>{tarea.story_points} pts</span>}
            </div>
        </div>
    );
}