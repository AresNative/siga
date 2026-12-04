"use client";

import { useActionState, useEffect } from "react";
import { FloatingField } from "@/components/auth/floating-field";
import { Mail } from "lucide-react";
import { inviteMemberAction, type MemberState } from "@/lib/settings/members-actions";

const initial: MemberState = {};

export function InviteForm({
    myRole,
    onSuccess,
}: {
    myRole: "owner" | "admin" | "member";
    onSuccess: (url?: string) => void;
}) {
    const [state, formAction, pending] = useActionState(inviteMemberAction, initial);

    useEffect(() => {
        if (state.success) onSuccess(state.inviteUrl);
    }, [state.success, state.inviteUrl, onSuccess]);

    return (
        <form action={formAction} className="space-y-4">
            <FloatingField
                label="Correo del invitado"
                name="email"
                type="email"
                icon={Mail}
                error={state.fieldErrors?.email}
                required
            />
            <div>
                <label className="mb-1.5 block text-sm font-medium text-muted">Rol</label>
                <select
                    name="role"
                    defaultValue="member"
                    className="h-12 w-full rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent"
                >
                    <option value="member">Miembro</option>
                    {myRole === "owner" && <option value="admin">Administrador</option>}
                </select>
            </div>

            {state.error && (
                <p className="rounded-md bg-danger/10 px-3 py-2 text-sm text-danger">{state.error}</p>
            )}

            <div className="flex justify-end pt-4">
                <button
                    type="submit"
                    disabled={pending}
                    className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-contrast hover:shadow-md disabled:opacity-70"
                >
                    {pending ? "Enviando..." : "Crear invitación"}
                </button>
            </div>
        </form>
    );
}