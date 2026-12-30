"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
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
import { createClient } from "@/lib/supabase/client"; // cliente de navegador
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
        // Ordenar por posición dentro de cada columna
        for (const estado of COLUMNAS) {
            map[estado].sort((a, b) => a.posicion - b.posicion);
        }
        return map;
    }, [tareas]);

    // ─── Sensores de dnd-kit ─────────────────────────────────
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

        // Determinar nuevo estado según la columna sobre la que se suelta
        const nuevoEstado = over.data.current?.estado as EstadoTarea | undefined;
        if (!nuevoEstado || nuevoEstado === tarea.estado) return;

        // Posición tentativa: al final de la columna destino
        const tareasDestino = tareasPorEstado[nuevoEstado];
        const nuevaPosicion =
            tareasDestino.length > 0 ? tareasDestino[tareasDestino.length - 1].posicion + 1 : 1;

        // Actualización optimista
        setTareas((prev) =>
            prev.map((t) =>
                t.id === tareaId ? { ...t, estado: nuevoEstado, posicion: nuevaPosicion } : t
            )
        );

        // Llamada al servidor
        const res = await moveTareaAction(tareaId, nuevoEstado, nuevaPosicion, proyecto.id);
        if (res.error) {
            // Rollback en caso de error
            setTareas((prev) =>
                prev.map((t) =>
                    t.id === tareaId ? { ...t, estado: tarea.estado, posicion: tarea.posicion } : t
                )
            );
        } else {
            router.refresh();
        }
    };

    return (
        <div className="p-6">
            <h1 className="mb-4 text-2xl font-semibold">{proyecto.nombre}</h1>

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
                        />
                    ))}
                </div>
                <DragOverlay>
                    {activeId ? (
                        <TareaCard tarea={tareas.find((t) => t.id === activeId)!} />
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
}

function Columna({ estado, tareas }: { estado: EstadoTarea; tareas: Tarea[] }) {
    return (
        <div className="flex flex-col rounded-xl border border-border bg-card/50">
            <div className={`rounded-t-xl px-3 py-2 text-sm font-semibold ${ESTADOS_TAREA[estado].color}`}>
                {ESTADOS_TAREA[estado].label} ({tareas.length})
            </div>
            <SortableContext
                items={tareas.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
            >
                <div className="flex flex-1 flex-col gap-2 p-2">
                    {tareas.map((tarea) => (
                        <TareaSortable key={tarea.id} tarea={tarea} />
                    ))}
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