export type EstadoTarea =
  | "backlog"
  | "todo"
  | "in_progress"
  | "review"
  | "done";
export type Prioridad = "baja" | "media" | "alta" | "urgente";
export type EstadoSprint = "planificado" | "activo" | "completado";

export type Proyecto = {
  id: string;
  nombre: string;
  descripcion: string | null;
  estado: "activo" | "pausado" | "completado";
};

export type Sprint = {
  id: string;
  proyecto_id: string;
  nombre: string;
  objetivo: string | null;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  estado: EstadoSprint;
};

export type Tarea = {
  id: string;
  proyecto_id: string;
  sprint_id: string | null;
  titulo: string;
  descripcion: string | null;
  estado: EstadoTarea;
  prioridad: Prioridad;
  story_points: number;
  asignado_a: string | null;
  posicion: number;
};

export const ESTADOS_TAREA: Record<
  EstadoTarea,
  { label: string; color: string }
> = {
  backlog: { label: "Backlog", color: "bg-gray-100 text-gray-700" },
  todo: { label: "Por hacer", color: "bg-blue-100 text-blue-700" },
  in_progress: { label: "En progreso", color: "bg-amber-100 text-amber-700" },
  review: { label: "En revisión", color: "bg-purple-100 text-purple-700" },
  done: { label: "Hecho", color: "bg-emerald-100 text-emerald-700" },
};
