// conexiones/conexiones-client.tsx
"use client";

import { useEffect, useState } from "react";

type Connection = {
    id: string;
    platform: "facebook" | "instagram" | "whatsapp";
    external_account_name: string | null;
    external_account_id: string;
    status: string;
};

const field =
    "w-full rounded-md border border-border bg-card p-3 text-text focus:outline-none focus:ring-2 focus:ring-accent";
const primaryButton =
    "rounded-md bg-primary px-5 py-3 font-semibold text-white disabled:opacity-40";

export function ConexionesClient({
    connections: initial,
    canManage,
}: {
    connections: Connection[];
    canManage: boolean;
}) {
    const [connections, setConnections] = useState(initial);
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        if (q.get("ok")) setMessage(`Cuentas conectadas: ${q.get("ok")}`);
        if (q.get("error")) setMessage(`Error: ${q.get("error")}`);
    }, []);

    async function revoke(id: string) {
        setBusy(true);
        setMessage("");
        try {
            const res = await fetch("/api/publicidad/connections", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const json = await res.json().catch(() => ({ error: "Error del servidor" }));
            if (!res.ok) throw new Error(json.error);
            setConnections((prev) => prev.filter((c) => c.id !== id));
        } catch (e) {
            setMessage((e as Error).message);
        }
        setBusy(false);
    }

    async function connectWhatsApp(data: FormData) {
        setBusy(true);
        setMessage("");
        try {
            const res = await fetch("/api/publicidad/connections/whatsapp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phoneNumberId: String(data.get("phoneNumberId") ?? ""),
                    wabaId: String(data.get("wabaId") ?? "") || undefined,
                    token: String(data.get("token") ?? ""),
                }),
            });
            const json = await res.json().catch(() => ({ error: "Error del servidor" }));
            if (!res.ok) throw new Error(json.error);
            setMessage("WhatsApp conectado. Recarga para verlo en la lista.");
        } catch (e) {
            setMessage((e as Error).message);
        }
        setBusy(false);
    }

    return (
        <div className="space-y-6">
            <section className="space-y-3">
                <h2 className="text-lg font-semibold">Cuentas conectadas</h2>

                {connections.length === 0 ? (
                    <p className="text-sm text-muted">Aún no hay cuentas conectadas.</p>
                ) : (
                    <ul className="divide-y rounded-xl border border-border bg-card">
                        {connections.map((c) => (
                            <li key={c.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                                <div>
                                    <span className="font-medium capitalize">{c.platform}</span>{" "}
                                    <span className="text-muted">{c.external_account_name ?? c.external_account_id}</span>
                                </div>
                                <span
                                    className={
                                        c.status === "active" ? "text-success" : "text-danger"
                                    }
                                >
                                    {c.status}
                                </span>
                                {canManage && (
                                    <button
                                        disabled={busy}
                                        onClick={() => revoke(c.id)}
                                        className="text-xs text-danger underline disabled:opacity-40"
                                    >
                                        Revocar
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            {canManage && (
                <>
                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">Conectar Facebook / Instagram</h2>
                        <p className="text-sm text-muted">
                            Autoriza la cuenta de Meta del negocio. Se conectarán las páginas donde
                            puedas publicar y las cuentas profesionales de Instagram vinculadas.
                        </p>
                        <a href="/api/publicidad/oauth/facebook/start" className={primaryButton}>
                            Conectar con Facebook
                        </a>
                    </section>

                    <section className="space-y-3">
                        <h2 className="text-lg font-semibold">Conectar WhatsApp</h2>
                        <p className="text-sm text-muted">
                            Pega el Phone Number ID y un token de System User con permisos de
                            WhatsApp Business.
                        </p>
                        <form
                            className="max-w-md space-y-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                connectWhatsApp(new FormData(e.currentTarget));
                            }}
                        >
                            <label className="block text-sm text-muted">
                                Phone Number ID
                                <input name="phoneNumberId" required className={field} />
                            </label>
                            <label className="block text-sm text-muted">
                                WABA ID (opcional)
                                <input name="wabaId" className={field} />
                            </label>
                            <label className="block text-sm text-muted">
                                Access Token
                                <textarea name="token" required rows={3} className={field} />
                            </label>
                            <button disabled={busy} className={primaryButton}>
                                Guardar conexión
                            </button>
                        </form>
                    </section>
                </>
            )}

            <p role="status" className="font-semibold">
                {busy ? "Trabajando…" : message}
            </p>
        </div>
    );
}