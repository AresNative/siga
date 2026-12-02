"use client";

import { useState } from "react";
import { Plus, Trash2, Mail, Phone } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { ProveedorForm } from "./proveedor-form";
import { deleteProveedorAction } from "@/lib/compras/proveedores-actions";

interface Proveedor {
    id: string;
    nombre: string;
    rfc: string | null;
    email: string | null;
    telefono: string | null;
}

export function ProveedoresClient({ initialData }: { initialData: Proveedor[] }) {
    const [isModalOpen, setIsModalOpen] = useState(false);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Proveedores</h1>
                    <p className="mt-1 text-sm text-muted">Gestiona tu directorio de proveedores.</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast transition-shadow hover:shadow-md"
                >
                    <Plus className="size-4" />
                    Nuevo proveedor
                </button>
            </header>

            <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-4 font-medium">Empresa</th>
                            <th className="px-6 py-4 font-medium">RFC</th>
                            <th className="px-6 py-4 font-medium">Contacto</th>
                            <th className="px-6 py-4 font-medium text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {initialData.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="px-6 py-8 text-center text-muted">
                                    No hay proveedores registrados aún.
                                </td>
                            </tr>
                        ) : (
                            initialData.map((prov) => (
                                <tr key={prov.id} className="hover:bg-bg/50 transition-colors">
                                    <td className="px-6 py-4 font-medium text-text">{prov.nombre}</td>
                                    <td className="px-6 py-4 text-muted">{prov.rfc || "-"}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1 text-xs text-muted">
                                            {prov.email && (
                                                <span className="flex items-center gap-1.5">
                                                    <Mail className="size-3" /> {prov.email}
                                                </span>
                                            )}
                                            {prov.telefono && (
                                                <span className="flex items-center gap-1.5">
                                                    <Phone className="size-3" /> {prov.telefono}
                                                </span>
                                            )}
                                            {!prov.email && !prov.telefono && "Sin contacto"}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={async () => {
                                                if (confirm("¿Eliminar este proveedor?")) {
                                                    const res = await deleteProveedorAction(prov.id);
                                                    if (res.error) alert(res.error);
                                                }
                                            }}
                                            className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger transition-colors"
                                            title="Eliminar"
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Registrar Proveedor"
            >
                <ProveedorForm onSuccess={() => setIsModalOpen(false)} />
            </Modal>
        </div>
    );
}