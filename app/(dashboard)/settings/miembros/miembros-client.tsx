"use client";

import { useState, useTransition } from "react";
import { Trash2, Copy, UserPlus } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { InviteForm } from "./invite-form";
import {
    removeMemberAction,
    revokeInvitationAction,
    updateMemberRoleAction,
} from "@/lib/settings/members-actions";

interface Membership {
    user_id: string;
    role: string;
    created_at: string;
    profiles: { full_name: string | null; avatar_url: string | null } | null;
}

interface Invitation {
    id: string;
    email: string;
    role: string;
    expires_at: string;
    accepted_at: string | null;
}

const ROLE_LABEL: Record<string, string> = {
    owner: "Propietario",
    admin: "Administrador",
    member: "Miembro",
};

export function MiembrosClient({
    memberships,
    invitations,
    myRole,
    myUserId,
}: {
    memberships: Membership[];
    invitations: Invitation[];
    myRole: "owner" | "admin" | "member";
    myUserId: string;
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [, startTransition] = useTransition();
    const [inviteUrl, setInviteUrl] = useState<string | null>(null);

    const handleCopy = async (url: string) => {
        await navigator.clipboard.writeText(url);
        setInviteUrl(url);
    };

    return (
        <div className="space-y-8">
            <section className="rounded-xl border border-border bg-card shadow-sm">
                <header className="flex items-center justify-between border-b border-border px-6 py-4">
                    <h2 className="text-base font-semibold text-titles">Miembros activos</h2>
                    <button
                        onClick={() => setIsOpen(true)}
                        className="flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-contrast hover:shadow-md"
                    >
                        <UserPlus className="size-4" /> Invitar
                    </button>
                </header>
                <table className="w-full text-left text-sm">
                    <thead className="bg-bg/50 text-xs uppercase text-muted">
                        <tr>
                            <th className="px-6 py-3 font-medium">Miembro</th>
                            <th className="px-6 py-3 font-medium">Rol</th>
                            <th className="px-6 py-3 font-medium">Desde</th>
                            <th className="px-6 py-3 font-medium text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                        {memberships.map((m) => {
                            const name = m.profiles?.full_name ?? "Sin nombre";
                            const isMe = m.user_id === myUserId;
                            return (
                                <tr key={m.user_id} className="hover:bg-bg/50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <span className="flex size-8 items-center justify-center rounded-full bg-accent-soft text-xs font-semibold text-accent-fg">
                                                {name[0]?.toUpperCase() ?? "?"}
                                            </span>
                                            <span className="font-medium text-text">
                                                {name} {isMe && <span className="text-xs text-muted">(tú)</span>}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {myRole === "owner" && !isMe ? (
                                            <select
                                                defaultValue={m.role}
                                                onChange={(e) =>
                                                    startTransition(async () => {
                                                        const res = await updateMemberRoleAction(
                                                            m.user_id,
                                                            e.target.value as "owner" | "admin" | "member"
                                                        );
                                                        if (res.error) alert(res.error);
                                                    })
                                                }
                                                className="rounded-md bg-input px-2 py-1 text-sm"
                                            >
                                                <option value="member">Miembro</option>
                                                <option value="admin">Administrador</option>
                                                <option value="owner">Propietario</option>
                                            </select>
                                        ) : (
                                            <span className="rounded-full bg-input px-2 py-0.5 text-xs font-medium text-muted">
                                                {ROLE_LABEL[m.role]}
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-xs text-muted">
                                        {new Date(m.created_at).toLocaleDateString("es-MX")}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        {!isMe && myRole !== "member" && (
                                            <button
                                                onClick={async () => {
                                                    if (confirm(`¿Remover a ${name}?`)) {
                                                        const res = await removeMemberAction(m.user_id);
                                                        if (res.error) alert(res.error);
                                                    }
                                                }}
                                                className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger"
                                            >
                                                <Trash2 className="size-4" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </section>

            <section className="rounded-xl border border-border bg-card shadow-sm">
                <header className="border-b border-border px-6 py-4">
                    <h2 className="text-base font-semibold text-titles">Invitaciones pendientes</h2>
                </header>
                {invitations.length === 0 ? (
                    <p className="px-6 py-8 text-center text-sm text-muted">Sin invitaciones pendientes.</p>
                ) : (
                    <table className="w-full text-left text-sm">
                        <thead className="bg-bg/50 text-xs uppercase text-muted">
                            <tr>
                                <th className="px-6 py-3 font-medium">Correo</th>
                                <th className="px-6 py-3 font-medium">Rol</th>
                                <th className="px-6 py-3 font-medium">Expira</th>
                                <th className="px-6 py-3 font-medium text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {invitations.map((inv) => (
                                <tr key={inv.id}>
                                    <td className="px-6 py-4 text-text">{inv.email}</td>
                                    <td className="px-6 py-4 text-muted">{ROLE_LABEL[inv.role]}</td>
                                    <td className="px-6 py-4 text-xs text-muted">
                                        {new Date(inv.expires_at).toLocaleDateString("es-MX")}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={async () => {
                                                const res = await revokeInvitationAction(inv.id);
                                                if (res.error) alert(res.error);
                                            }}
                                            className="rounded-md p-2 text-muted hover:bg-danger/10 hover:text-danger"
                                        >
                                            <Trash2 className="size-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </section>

            <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Invitar miembro">
                <InviteForm
                    myRole={myRole}
                    onSuccess={(url) => {
                        setIsOpen(false);
                        if (url) {
                            navigator.clipboard.writeText(url).catch(() => { });
                            alert(`Invitación creada. Enlace copiado:\n${url}`);
                        }
                    }}
                />
            </Modal>
        </div>
    );
}