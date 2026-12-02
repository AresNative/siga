"use client";

import { useState } from "react";
import { Gavel, Plus } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { SubastaForm } from "./subasta-form";
import { PujaForm } from "./puja-form";

interface Subasta {
    id: string;
    titulo: string;
    descripcion: string | null;
    precio_base: number;
    cierra_en: string;
    estado: string;
    mejor_puja: number | null;
}

export function SubastasClient({ initialData }: { initialData: Subasta[] }) {
    const [isOpen, setIsOpen] = useState(false);
    const [active, setActive] = useState<Subasta | null>(null);

    return (
        <div className="space-y-6">
            <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold text-titles">Subastas</h1>
                    <p className="mt-1 text-sm text-muted">Rondas de pujas para los insumos críticos.</p>
                </div>
                <button
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md"
                >
                    <Plus className="size-4" /> Nueva subasta
                </button>
            </header>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {initialData.length === 0 ? (
                    <p className="col-span-full rounded-xl border border-dashed border-border bg-card p-8 text-center text-sm text-muted">
                        Aún no hay subastas activas.
                    </p>
                ) : (
                    initialData.map((s) => {
                        const expired = new Date(s.cierra_en) < new Date();
                        const winner = s.estado !== "abierta" || expired;
                        return (
                            <article
                                key={s.id}
                                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5 shadow-sm"
                            >
                                <div className="flex items-start justify-between gap-2">
                                    <h3 className="font-semibold text-text">{s.titulo}</h3>
                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium uppercase ${winner
                                                ? "bg-input text-muted"
                                                : "bg-success/15 text-success"
                                            }`}
                                    >
                                        {winner ? "Cerrada" : "Abierta"}
                                    </span>
                                </div>
                                {s.descripcion && <p className="text-xs text-muted">{s.descripcion}</p>}
                                <dl className="grid grid-cols-2 gap-2 text-xs">
                                    <div>
                                        <dt className="text-muted">Base</dt>
                                        <dd className="font-medium text-text">${Number(s.precio_base).toFixed(2)}</dd>
                                    </div>
                                    <div>
                                        <dt className="text-muted">Mejor puja</dt>
                                        <dd className="font-medium text-accent-fg">
                                            {s.mejor_puja ? `$${Number(s.mejor_puja).toFixed(2)}` : "—"}
                                        </dd>
                                    </div>
                                    <div className="col-span-2">
                                        <dt className="text-muted">Cierra</dt>
                                        <dd className="text-text">
                                            {new Date(s.cierra_en).toLocaleString("es-MX")}
                                        </dd>
                                    </div>
                                </dl>
                                <button
                                    onClick={() => setActive(s)}
                                    disabled={winner}
                                    className="mt-auto flex items-center justify-center gap-1.5 rounded-md bg-primary py-2 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-50"
                                >
                                    <Gavel className="size-4" /> Pujar
                                </button>
                            </article>
                        );
                    })
                )}
            </div>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Nueva Subasta">
                <SubastaForm onSuccess={() => setIsOpen(false)} />
            </Modal>

            {active && (
                <Modal isOpen={!!active} onClose={() => setActive(null)} title={`Pujar: ${active.titulo}`}>
                    <PujaForm subasta={active} onSuccess={() => setActive(null)} />
                </Modal>
            )}
        </div>
    );
}