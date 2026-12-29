"use client";

import { useEffect, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Loader2,
    RefreshCw,
    Trash2,
    XCircle,
} from "lucide-react";
import {
    FacebookIcon,
    InstagramIcon,
    WhatsAppIcon,
} from "@/lib/publicidad/brand-icons";

type Connection = {
    id: string;
    platform: "facebook" | "instagram" | "whatsapp";
    external_account_name: string | null;
    external_account_id: string;
    parent_external_id: string | null;
    status: "active" | "needs_reauth" | "revoked";
    owner_user_id: string | null;
    created_at: string;
};

type Platform = "facebook" | "instagram" | "whatsapp";

const PLATFORM_META = {
    facebook: { label: "Facebook", Icon: FacebookIcon, color: "text-[#1877F2]" },
    instagram: { label: "Instagram", Icon: InstagramIcon, color: "text-[#E4405F]" },
    whatsapp: { label: "WhatsApp", Icon: WhatsAppIcon, color: "text-[#25D366]" },
} as const;

const PLATFORM_ORDER: Platform[] = ["facebook", "instagram", "whatsapp"];

const styles = {
    field:
        "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-text placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition",
    label: "block text-xs font-medium text-text mb-1",
    primary:
        "inline-flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-shadow hover:shadow-md disabled:opacity-50",
    secondary:
        "inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-text transition-shadow hover:shadow-md disabled:opacity-50",
    danger:
        "inline-flex items-center justify-center gap-1.5 rounded-full p-1.5 text-xs font-medium text-danger hover:bg-danger/10 transition disabled:opacity-50",
} as const;

export function ConexionesClient({
    connections: initial,
    canManage,
}: {
    connections: Connection[];
    canManage: boolean;
}) {
    const [connections, setConnections] = useState(initial);
    const [message, setMessage] = useState<{ type: "ok" | "error" | ""; text: string }>({
        type: "",
        text: "",
    });
    const [busy, setBusy] = useState<string | null>(null);

    useEffect(() => {
        const q = new URLSearchParams(window.location.search);
        const ok = q.get("ok");
        const err = q.get("error");
        if (ok) {
            const n = Number(ok);
            setMessage({
                type: "ok",
                text:
                    n === 0
                        ? "No se conectaron páginas nuevas. Asegúrate de tener permisos de administrador en al menos una página."
                        : `${n} cuenta${n === 1 ? "" : "s"} conectada${n === 1 ? "" : "s"} correctamente.`,
            });
        } else if (err) {
            const map: Record<string, string> = {
                oauth: "El flujo de autorización se canceló o falló.",
                state: "La sesión de autorización expiró. Vuelve a intentarlo.",
            };
            setMessage({ type: "error", text: map[err] ?? `Error: ${err}` });
        }
        if (ok || err) window.history.replaceState({}, "", "/publicidad/conexiones");
    }, []);

    async function revoke(id: string, label: string) {
        if (!confirm(`¿Revocar "${label}"? Dejarás de poder publicar en esta cuenta.`)) return;
        setBusy(id);
        setMessage({ type: "", text: "" });
        try {
            const res = await fetch("/api/publicidad/connections", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
            });
            const json = await res.json().catch(() => ({ error: "Error del servidor" }));
            if (!res.ok) throw new Error(json.error);
            setConnections((prev) => prev.filter((c) => c.id !== id));
            setMessage({ type: "ok", text: "Conexión revocada." });
        } catch (e) {
            setMessage({ type: "error", text: (e as Error).message });
        } finally {
            setBusy(null);
        }
    }

    async function connectWhatsApp(form: HTMLFormElement) {
        setBusy("whatsapp");
        setMessage({ type: "", text: "" });
        try {
            const data = new FormData(form);
            const res = await fetch("/api/publicidad/connections/whatsapp", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    phoneNumberId: String(data.get("phoneNumberId") ?? "").trim(),
                    wabaId: String(data.get("wabaId") ?? "").trim() || undefined,
                    token: String(data.get("token") ?? "").trim(),
                }),
            });
            const json = await res.json().catch(() => ({ error: "Error del servidor" }));
            if (!res.ok) throw new Error(json.error);

            const fresh = await fetch("/api/publicidad/connections")
                .then((r) => r.json())
                .catch(() => null);
            if (fresh?.connections) setConnections(fresh.connections);

            form.reset();
            setMessage({ type: "ok", text: "WhatsApp conectado." });
        } catch (e) {
            setMessage({ type: "error", text: (e as Error).message });
        } finally {
            setBusy(null);
        }
    }

    const grouped = PLATFORM_ORDER.map((p) => ({
        platform: p,
        items: connections.filter((c) => c.platform === p),
    }));

    const totalActive = connections.filter((c) => c.status === "active").length;
    const totalReauth = connections.filter((c) => c.status === "needs_reauth").length;

    return (
        <div className="space-y-6 max-w-3xl">
            {message.text && (
                <div
                    role="status"
                    className={`flex items-start gap-2 rounded-lg p-3 text-sm ${message.type === "ok"
                            ? "bg-success/10 text-success"
                            : "bg-danger/10 text-danger"
                        }`}
                >
                    {message.type === "ok" ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span className="flex-1">{message.text}</span>
                </div>
            )}

            {totalReauth > 0 && canManage && (
                <div className="flex items-start gap-2 rounded-lg p-3 text-sm bg-danger/10 text-danger">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="flex-1">
                        {totalReauth} cuenta{totalReauth === 1 ? "" : "s"} necesita
                        {totalReauth === 1 ? "" : "n"} reconexión. Los tokens expiraron o fueron
                        revocados.
                    </span>
                </div>
            )}

            <section className="rounded-xl border border-border bg-card overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-bg flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-text">Cuentas conectadas</h2>
                    <span className="text-xs text-muted">
                        {totalActive} activa{totalActive === 1 ? "" : "s"}
                    </span>
                </div>

                {connections.length === 0 ? (
                    <div className="p-6 text-center">
                        <p className="text-sm text-muted">Aún no hay cuentas conectadas.</p>
                        {canManage && (
                            <p className="text-xs text-muted mt-1">
                                Conecta tu primera cuenta abajo para empezar a publicar.
                            </p>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-border">
                        {grouped.map(({ platform, items }) => {
                            if (items.length === 0) return null;
                            const meta = PLATFORM_META[platform];
                            const Icon = meta.Icon;
                            return (
                                <div key={platform} className="p-3 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <Icon className={`w-4 h-4 ${meta.color}`} />
                                        <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                                            {meta.label}
                                        </span>
                                        <span className="text-xs text-muted">· {items.length}</span>
                                    </div>

                                    <ul className="space-y-1.5">
                                        {items.map((c) => {
                                            const isReauth = c.status === "needs_reauth";
                                            const label = c.external_account_name ?? c.external_account_id;
                                            const itemBusy = busy === c.id;
                                            return (
                                                <li
                                                    key={c.id}
                                                    className="flex items-center gap-3 rounded-lg border border-border bg-bg p-2.5 text-sm"
                                                >
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-medium text-text truncate">{label}</div>
                                                        <div className="text-xs text-muted truncate">
                                                            ID: {c.external_account_id}
                                                            {c.owner_user_id && " · personal"}
                                                        </div>
                                                    </div>

                                                    <span
                                                        className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${c.status === "active"
                                                                ? "bg-success/10 text-success"
                                                                : "bg-danger/10 text-danger"
                                                            }`}
                                                    >
                                                        {c.status === "active" ? (
                                                            <>
                                                                <CheckCircle2 className="w-3 h-3" /> Activa
                                                            </>
                                                        ) : (
                                                            <>
                                                                <XCircle className="w-3 h-3" /> Requiere reconexión
                                                            </>
                                                        )}
                                                    </span>

                                                    {canManage && (
                                                        <>
                                                            {isReauth && platform !== "whatsapp" && (
                                                                <a
                                                                    href="/api/publicidad/oauth/facebook/start"
                                                                    className={styles.secondary}
                                                                    title="Autoriza de nuevo la cuenta"
                                                                >
                                                                    <RefreshCw className="w-3 h-3" />
                                                                    Reconectar
                                                                </a>
                                                            )}
                                                            <button
                                                                type="button"
                                                                disabled={busy !== null}
                                                                onClick={() => revoke(c.id, label)}
                                                                className={styles.danger}
                                                                title="Revocar conexión"
                                                                aria-label="Revocar conexión"
                                                            >
                                                                {itemBusy ? (
                                                                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                                                ) : (
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                )}
                                                            </button>
                                                        </>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {canManage ? (
                <>
                    <section className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                            <FacebookIcon className="w-4 h-4 text-[#1877F2]" />
                            <span>Facebook e Instagram</span>
                        </h2>
                        <p className="text-sm text-muted">
                            Autoriza la cuenta de Meta del negocio. Se conectarán las Páginas de
                            Facebook donde tengas permiso de publicar y las cuentas profesionales de
                            Instagram vinculadas a esas páginas.
                        </p>
                        <a href="/api/publicidad/oauth/facebook/start" className={styles.primary}>
                            <FacebookIcon className="w-4 h-4" />
                            Conectar con Facebook
                        </a>
                    </section>

                    <section className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                            <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                            <span>WhatsApp Business</span>
                        </h2>
                        <p className="text-sm text-muted">
                            Pega el Phone Number ID de tu número de WhatsApp Business y un token de
                            System User con permisos{" "}
                            <code className="text-xs bg-bg px-1 rounded">
                                whatsapp_business_messaging
                            </code>{" "}
                            y{" "}
                            <code className="text-xs bg-bg px-1 rounded">
                                whatsapp_business_management
                            </code>
                            . Si el token expira, vuelve a pegarlo en este mismo formulario.
                        </p>
                        <form
                            className="space-y-3"
                            onSubmit={(e) => {
                                e.preventDefault();
                                connectWhatsApp(e.currentTarget);
                            }}
                        >
                            <div>
                                <label className={styles.label}>
                                    Phone Number ID <span className="text-danger">*</span>
                                </label>
                                <input
                                    name="phoneNumberId"
                                    required
                                    placeholder="123456789012345"
                                    className={styles.field}
                                />
                            </div>
                            <div>
                                <label className={styles.label}>
                                    WABA ID <span className="text-muted">(opcional)</span>
                                </label>
                                <input
                                    name="wabaId"
                                    placeholder="123456789012345"
                                    className={styles.field}
                                />
                            </div>
                            <div>
                                <label className={styles.label}>
                                    Access Token <span className="text-danger">*</span>
                                </label>
                                <textarea
                                    name="token"
                                    required
                                    rows={3}
                                    placeholder="EAAG..."
                                    className={`${styles.field} font-mono text-xs`}
                                />
                            </div>
                            <button type="submit" disabled={busy !== null} className={styles.primary}>
                                {busy === "whatsapp" ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" /> Guardando…
                                    </>
                                ) : (
                                    "Guardar conexión"
                                )}
                            </button>
                        </form>
                    </section>
                </>
            ) : (
                <div className="rounded-lg border border-border bg-bg p-4 text-sm text-muted">
                    <p>
                        Solo los <strong className="text-text">owner</strong> y{" "}
                        <strong className="text-text">admin</strong> del workspace pueden conectar o
                        revocar cuentas. Puedes publicar en las cuentas activas desde{" "}
                        <a
                            href="/publicidad/crear"
                            className="text-accent hover:underline font-medium"
                        >
                            Publicidad → Crear
                        </a>
                        .
                    </p>
                </div>
            )}
        </div>
    );
}