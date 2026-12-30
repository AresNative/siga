export type TipoReunion = "interna" | "cliente" | "proveedor" | "seguimiento";

export type Reunion = {
  id: string;
  titulo: string;
  descripcion: string | null;
  inicio: string;
  fin: string;
  tipo: TipoReunion;
  enlace: string | null;
  asistentes: string[];
};

export const TIPOS: Record<TipoReunion, { label: string; cls: string }> = {
  interna: {
    label: "Interna",
    cls: "bg-blue-100 border-blue-300 text-blue-900",
  },
  cliente: {
    label: "Cliente",
    cls: "bg-emerald-100 border-emerald-300 text-emerald-900",
  },
  proveedor: {
    label: "Proveedor",
    cls: "bg-violet-100 border-violet-300 text-violet-900",
  },
  seguimiento: {
    label: "Seguimiento",
    cls: "bg-amber-100 border-amber-300 text-amber-900",
  },
};
