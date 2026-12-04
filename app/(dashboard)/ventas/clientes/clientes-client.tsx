"use client";

import { useState } from "react";
import { Plus, Trash2, Mail, Phone } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ClienteForm } from "./cliente-form";
import { deleteClienteAction } from "@/lib/ventas/actions";

interface Cliente {
    id: string;
    nombre: string;
    rfc: string | null;
    email: string | null;
    telefono: string | null;
    direccion: string | null;
}

export function ClientesClient({ initialData }: { initialData: Cliente[] }) {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Clientes</h1>
                    <p className="mt-1 text-sm text-muted">Directorio de clientes para ventas.</p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md"
                >
                    <Plus className="size-4" /> Nuevo cliente
                </button>
            </header>

            <div className="overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">Nombre</th>
                            <th className="px-6 py-4 font-medium">RFC</th>
                            <th className="px-6 py-4 font-medium">Contacto</th>
                            <th className="px-6 py-4 font-medium text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {initialData.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-muted">
                                    Sin clientes registrados.
                                </td>
                            </tr>
                        ) : (
                            initialData.map((c) => (
                                <tr key={c.id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4 font-medium text-text">{c.nombre}</td>
                                    <td className="px-6 py-4 text-muted">{c.rfc ?? "—"}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1 text-xs text-muted">
                                            {c.email && (
                                                <span className="flex items-center gap-1.5"><Mail className="size-3" />{c.email}</span>
                                            )}
                                            {c.telefono && (
                                                <span className="flex items-center gap-1.5"><Phone className="size-3" />{c.telefono}</span>
                                            )}
                                            {!c.email && !c.telefono && "Sin contacto"}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={async () => {
                                                if (confirm(`¿Eliminar a ${c.nombre}?`)) {
                                                    const res = await deleteClienteAction(c.id);
                                                    if (res.error) alert(res.error);
                                                }
                                            }}
                                            className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Nuevo cliente">
                <ClienteForm onSuccess={() => setIsOpen(false)} />
            </Modal>
        </div>
    );
}