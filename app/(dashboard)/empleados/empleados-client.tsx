"use client";

import { useState } from "react";
import { Plus, Trash2, UserCheck, UserX } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { EmpleadoForm } from "./empleado-form";
import {
    deleteEmpleadoAction,
    toggleEmpleadoActivoAction,
} from "@/lib/empleados/actions";

interface Empleado {
    id: string;
    numero_empleado: string;
    nombre: string;
    email: string | null;
    telefono: string | null;
    puesto: string | null;
    departamento: string | null;
    sueldo_diario: number;
    fecha_ingreso: string | null;
    activo: boolean;
}

export function EmpleadosClient({
    initialData,
    role,
}: {
    initialData: Empleado[];
    role: "owner" | "admin" | "member";
}) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Empleados</h1>
                    <p className="mt-1 text-sm text-muted">
                        Expedientes y datos laborales del personal.
                    </p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md"
                >
                    <Plus className="size-4" /> Nuevo empleado
                </button>
            </header>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">#</th>
                            <th className="px-6 py-4 font-medium">Nombre</th>
                            <th className="px-6 py-4 font-medium">Puesto</th>
                            <th className="px-6 py-4 font-medium">Departamento</th>
                            <th className="px-6 py-4 font-medium text-right">Sueldo diario</th>
                            <th className="px-6 py-4 font-medium">Estado</th>
                            <th className="px-6 py-4 font-medium text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {initialData.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-muted">
                                    Aún no hay empleados registrados.
                                </td>
                            </tr>
                        ) : (
                            initialData.map((e) => (
                                <tr key={e.id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4 font-mono text-xs text-muted">{e.numero_empleado}</td>
                                    <td className="px-6 py-4 font-medium text-text">{e.nombre}</td>
                                    <td className="px-6 py-4 text-muted">{e.puesto ?? "—"}</td>
                                    <td className="px-6 py-4 text-muted">{e.departamento ?? "—"}</td>
                                    <td className="px-6 py-4 text-right">${Number(e.sueldo_diario).toFixed(2)}</td>
                                    <td className="px-6 py-4">
                                        <span
                                            className={`rounded-full px-2 py-0.5 text-xs font-medium ${e.activo
                                                    ? "bg-success/15 text-success"
                                                    : "bg-input text-muted"
                                                }`}
                                        >
                                            {e.activo ? "Activo" : "Inactivo"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() =>
                                                    toggleEmpleadoActivoAction(e.id, !e.activo)
                                                }
                                                title={e.activo ? "Desactivar" : "Activar"}
                                                className="rounded-md p-2 text-muted hover:bg-input"
                                            >
                                                {e.activo ? (
                                                    <UserX className="size-4" />
                                                ) : (
                                                    <UserCheck className="size-4" />
                                                )}
                                            </button>
                                            <button
                                                onClick={async () => {
                                                    if (confirm(`¿Eliminar a ${e.nombre}?`))
                                                        await deleteEmpleadoAction(e.id);
                                                }}
                                                className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger"
                                                title="Eliminar"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Nuevo empleado">
                <EmpleadoForm onSuccess={() => setIsOpen(false)} />
            </Modal>
        </div>
    );
}