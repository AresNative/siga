"use client";

import { useMemo, useState } from "react";
import { templates, type TemplateId } from "@/lib/publicidad/templates";

type Connection = {
    id: string;
    platform: "facebook" | "instagram" | "whatsapp";
    external_account_name: string | null;
    status: string;
};

const field =
    "w-full rounded-md border border-border bg-card p-3 text-text focus:outline-none focus:ring-2 focus:ring-accent";
const primaryButton =
    "rounded-md bg-primary px-5 py-3 font-semibold text-white disabled:opacity-40";

export function CrearClient({ connections }: { connections: Connection[] }) {
    const [template, setTemplate] = useState<TemplateId>("oferta");
    const [preview, setPreview] = useState("");
    const [image, setImage] = useState<{ imageId: string; url: string }>();
    const [platform, setPlatform] = useState<"facebook" | "instagram" | "whatsapp" | "">("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const active = useMemo(
        () => connections.filter((c) => c.status === "active"),
        [connections],
    );

    const platforms = useMemo(
        () => Array.from(new Set(active.map((c) => c.platform))),
        [active],
    );

    async function run(task: () => Promise<void>) {
        setBusy(true);
        setMessage("");
        try {
            await task();
        } catch (e) {
            setMessage((e as Error).message);
        }
        setBusy(false);
    }

    async function call(url: string, init: RequestInit) {
        const res = await fetch(url, { ...init, credentials: "same-origin" });
        const json = await res.json().catch(() => ({ error: "El servidor no respondió bien" }));
        if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
        return json;
    }

    const generate = (data: FormData) =>
        run(async () => {
            data.set("template", template);
            const json = await call("/api/publicidad/generate", { method: "POST", body: data });
            setImage({ imageId: json.imageId, url: json.url });
            if (!platform && platforms[0]) setPlatform(platforms[0]);
        });

    const publish = (data: FormData) =>
        run(async () => {
            if (!image) return;
            if (!platform) throw new Error("Elige una red conectada");

            const json = await call("/api/publicidad/publish", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    imageId: image.imageId,
                    platform,
                    caption: String(data.get("caption") ?? ""),
                    phone: platform === "whatsapp" ? String(data.get("phone") ?? "") : undefined,
                }),
            });

            setMessage(
                `Publicado en ${platform}${json.externalId ? ` (${json.externalId})` : ""}`,
            );
        });

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
                <form
                    className="space-y-3"
                    onSubmit={(e) => {
                        e.preventDefault();
                        generate(new FormData(e.currentTarget));
                    }}
                >
                    <label className="block text-sm text-muted">
                        Foto (máx. 4 MB)
                        <input
                            name="file"
                            type="file"
                            required
                            accept="image/jpeg,image/png,image/webp"
                            className={field}
                            onChange={(e) => {
                                const f = e.target.files?.[0];
                                setPreview(f ? URL.createObjectURL(f) : "");
                                setImage(undefined);
                            }}
                        />
                    </label>

                    <label className="block text-sm text-muted">
                        Título
                        <input name="title" required maxLength={40} className={field} />
                    </label>

                    <label className="block text-sm text-muted">
                        Subtítulo
                        <input name="subtitle" maxLength={90} className={field} />
                    </label>

                    <div className="flex flex-wrap gap-2">
                        {Object.entries(templates).map(([id, t]) => (
                            <button
                                type="button"
                                key={id}
                                aria-pressed={id === template}
                                onClick={() => {
                                    setTemplate(id as TemplateId);
                                    setImage(undefined);
                                }}
                                style={{ background: t.bg, color: t.fg }}
                                className="rounded-md border-4 border-transparent px-4 py-2 aria-pressed:border-primary"
                            >
                                {t.name}
                            </button>
                        ))}
                    </div>

                    <button disabled={busy} className={primaryButton}>
                        Generar imagen
                    </button>
                </form>

                {image && (
                    <form
                        className="space-y-3"
                        onSubmit={(e) => {
                            e.preventDefault();
                            publish(new FormData(e.currentTarget));
                        }}
                    >
                        {platforms.length === 0 ? (
                            <p className="text-sm text-muted">
                                No tienes cuentas conectadas.{" "}
                                <a className="underline text-titles" href="/publicidad/conexiones">
                                    Conecta una aquí
                                </a>
                                .
                            </p>
                        ) : (
                            <label className="block text-sm text-muted">
                                Red
                                <select
                                    value={platform}
                                    onChange={(e) => setPlatform(e.target.value as typeof platform)}
                                    className={field}
                                >
                                    {platforms.map((p) => (
                                        <option key={p} value={p}>
                                            {p}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        )}

                        <label className="block text-sm text-muted">
                            Texto de la publicación
                            <textarea name="caption" maxLength={1000} className={field} />
                        </label>

                        {platform === "whatsapp" && (
                            <label className="block text-sm text-muted">
                                WhatsApp destino (con lada de país)
                                <input name="phone" inputMode="numeric" className={field} />
                            </label>
                        )}

                        <button disabled={busy || platforms.length === 0} className={primaryButton}>
                            Publicar
                        </button>

                        <a href={image.url} target="_blank" rel="noreferrer" className="underline text-sm">
                            Abrir imagen para descargar
                        </a>
                    </form>
                )}
            </div>

            <div className="flex aspect-[4/5] items-center justify-center self-start overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                {image?.url || preview ? (
                    <img
                        src={image?.url ?? preview}
                        alt="Vista del anuncio"
                        className="h-full w-full object-contain"
                    />
                ) : (
                    <p className="text-muted">Sube una foto para empezar</p>
                )}
            </div>

            <p role="status" className="md:col-span-2 font-semibold">
                {busy ? "Trabajando…" : message}
            </p>
        </div>
    );
}