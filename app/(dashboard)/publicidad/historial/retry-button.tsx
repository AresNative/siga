"use client";

import { useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";

export function RetryButton({
    imageId,
    platform,
    connectionId,
    caption,
    phone,
}: {
    imageId: string;
    platform: "facebook" | "instagram" | "whatsapp";
    connectionId: string | null;
    caption: string;
    phone: string | null;
}) {
    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState<"idle" | "ok" | "error">("idle");
    const [error, setError] = useState("");

    async function retry() {
        setBusy(true);
        setError("");
        try {
            const res = await fetch("/api/publicidad/publish", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    imageId,
                    platform,
                    connectionId: connectionId ?? undefined,
                    caption,
                    phone: phone ?? undefined,
                }),
            });
            const json = await res.json().catch(() => ({ error: "Error del servidor" }));
            if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
            setStatus("ok");
            window.location.reload();
        } catch (e) {
            setStatus("error");
            setError((e as Error).message);
        } finally {
            setBusy(false);
        }
    }

    if (status === "ok") {
        return <span className="text-xs text-success">Reintento enviado</span>;
    }

    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={retry}
                disabled={busy}
                className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-accent hover:bg-accent/10 transition disabled:opacity-50"
            >
                {busy ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                    <RefreshCw className="w-3 h-3" />
                )}
                {busy ? "Reintentando…" : "Reintentar"}
            </button>
            {status === "error" && (
                <span className="text-xs text-danger max-w-[240px] truncate" title={error}>
                    {error}
                </span>
            )}
        </div>
    );
}