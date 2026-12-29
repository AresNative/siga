"use client";

import { useMemo, useState } from "react";
import { TEMPLATE_LIST, TEMPLATES } from "@/lib/publicidad/templates";
import type { FeatureItem, TemplateDefinition, TemplateField } from "@/lib/publicidad/templates/types";
import { ICON_KEYS } from "@/lib/publicidad/templates/icons";

type Connection = {
    id: string;
    platform: "facebook" | "instagram" | "whatsapp";
    external_account_name: string | null;
    status: string;
};

const field =
    "w-full rounded-md border border-border bg-card p-3 text-text focus:outline-none focus:ring-2 focus:ring-accent";
const labelStyle = "block text-sm text-muted";
const primaryButton =
    "rounded-md bg-primary px-5 py-3 font-semibold text-white disabled:opacity-40";
const ghostButton =
    "rounded-md border border-border px-4 py-2 text-sm text-text hover:bg-bg disabled:opacity-40";

function defaultsFor(tpl: TemplateDefinition) {
    const texts: Record<string, string> = {};
    const features: FeatureItem[] = [];
    for (const f of tpl.fields) {
        if ((f.type === "text" || f.type === "textarea") && f.default) texts[f.key] = f.default;
        if (f.type === "features" && f.min > 0 && features.length === 0) {
            features.push({ icon: "check", title: "", description: "" });
        }
    }
    return { texts, features };
}

export function CrearClient({ connections }: { connections: Connection[] }) {
    const [templateId, setTemplateId] = useState(TEMPLATE_LIST[0].id);
    const tpl = TEMPLATES[templateId];

    const initial = useMemo(() => defaultsFor(tpl), [tpl]);
    const [texts, setTexts] = useState<Record<string, string>>(initial.texts);
    const [features, setFeatures] = useState<FeatureItem[]>(initial.features);
    const [files, setFiles] = useState<Record<string, File | null>>({});
    const [previews, setPreviews] = useState<Record<string, string>>({});

    const [image, setImage] = useState<{ imageId: string; url: string }>();
    const [platform, setPlatform] = useState<"facebook" | "instagram" | "whatsapp" | "">("");
    const [message, setMessage] = useState("");
    const [busy, setBusy] = useState(false);

    const active = useMemo(() => connections.filter((c) => c.status === "active"), [connections]);
    const platforms = useMemo(() => Array.from(new Set(active.map((c) => c.platform))), [active]);

    function selectTemplate(id: string) {
        const next = TEMPLATES[id];
        setTemplateId(id);
        const d = defaultsFor(next);
        setTexts(d.texts);
        setFeatures(d.features);
        setFiles({});
        setPreviews({});
        setImage(undefined);
    }

    function setText(key: string, value: string) {
        setTexts((prev) => ({ ...prev, [key]: value }));
    }

    function setFile(fieldKey: string, file: File | null) {
        setFiles((prev) => ({ ...prev, [fieldKey]: file }));
        setPreviews((prev) => ({
            ...prev,
            [fieldKey]: file ? URL.createObjectURL(file) : "",
        }));
        setImage(undefined);
    }

    function addFeature() {
        const fld = tpl.fields.find((f) => f.type === "features") as Extract<TemplateField, { type: "features" }> | undefined;
        if (!fld || features.length >= fld.max) return;
        setFeatures((prev) => [...prev, { icon: "check", title: "", description: "" }]);
    }

    function removeFeature(i: number) {
        setFeatures((prev) => prev.filter((_, idx) => idx !== i));
    }

    function updateFeature(i: number, patch: Partial<FeatureItem>) {
        setFeatures((prev) => prev.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
    }

    async function call(url: string, init: RequestInit) {
        const res = await fetch(url, { ...init, credentials: "same-origin" });
        const json = await res.json().catch(() => ({ error: "El servidor no respondió bien" }));
        if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
        return json;
    }

    const generate = () => {
        setBusy(true);
        setMessage("");
        (async () => {
            try {
                const fd = new FormData();
                fd.set("template", tpl.id);
                fd.set("payload", JSON.stringify({ texts, features }));
                for (const [key, file] of Object.entries(files)) {
                    if (file) fd.set(`file_${key}`, file);
                }
                const json = await call("/api/publicidad/generate", { method: "POST", body: fd });
                setImage({ imageId: json.imageId, url: json.url });
                if (!platform && platforms[0]) setPlatform(platforms[0]);
            } catch (e) {
                setMessage((e as Error).message);
            }
            setBusy(false);
        })();
    };

    const publish = (data: FormData) => {
        if (!image) return;
        if (!platform) return setMessage("Elige una red conectada");
        setBusy(true);
        setMessage("");
        (async () => {
            try {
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
                setMessage(`Publicado en ${platform}${json.externalId ? ` (${json.externalId})` : ""}`);
            } catch (e) {
                setMessage((e as Error).message);
            }
            setBusy(false);
        })();
    };

    const featureField = tpl.fields.find((f) => f.type === "features") as
        | Extract<TemplateField, { type: "features" }>
        | undefined;

    return (
        <div className="grid gap-8 md:grid-cols-2">
            <div className="space-y-6">
                {/* Selector de plantilla */}
                <div className="space-y-2">
                    <p className={labelStyle}>Plantilla</p>
                    <div className="flex flex-wrap gap-2">
                        {TEMPLATE_LIST.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                aria-pressed={t.id === templateId}
                                onClick={() => selectTemplate(t.id)}
                                className="rounded-md border-2 border-border px-4 py-2 text-sm aria-pressed:border-primary"
                            >
                                {t.name}
                            </button>
                        ))}
                    </div>
                    <p className="text-xs text-muted">{tpl.description}</p>
                </div>

                {/* Campos dinámicos */}
                <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); generate(); }}>
                    {tpl.fields
                        .filter((f) => f.type !== "features")
                        .map((f) => {
                            if (f.type === "image") {
                                return (
                                    <label key={f.key} className={labelStyle}>
                                        {f.label}
                                        {f.required ? " *" : ""}
                                        <input
                                            type="file"
                                            accept="image/jpeg,image/png,image/webp"
                                            className={field}
                                            onChange={(e) => setFile(f.key, e.target.files?.[0] ?? null)}
                                        />
                                        {f.help ? <span className="text-xs text-muted">{f.help}</span> : null}
                                        {previews[f.key] ? (
                                            <img
                                                src={previews[f.key]}
                                                alt=""
                                                className="mt-2 max-h-32 rounded border border-border object-contain"
                                            />
                                        ) : null}
                                    </label>
                                );
                            }
                            if (f.type === "textarea") {
                                return (
                                    <label key={f.key} className={labelStyle}>
                                        {f.label}
                                        {f.required ? " *" : ""}
                                        <textarea
                                            value={texts[f.key] ?? ""}
                                            onChange={(e) => setText(f.key, e.target.value)}
                                            maxLength={f.maxLength}
                                            placeholder={f.placeholder}
                                            required={f.required}
                                            className={field}
                                        />
                                    </label>
                                );
                            }
                            if (f.type === "text") {
                                return (
                                    <label key={f.key} className={labelStyle}>
                                        {f.label}
                                        {f.required ? " *" : ""}
                                        <input
                                            value={texts[f.key] ?? ""}
                                            onChange={(e) => setText(f.key, e.target.value)}
                                            maxLength={f.maxLength}
                                            placeholder={f.placeholder}
                                            required={f.required}
                                            className={field}
                                        />
                                    </label>
                                );
                            }
                            return null;
                        })}

                    {/* Features */}
                    {featureField ? (
                        <div className="space-y-2">
                            <p className={labelStyle}>{featureField.label}</p>
                            {features.map((feat, i) => (
                                <div key={i} className="space-y-2 rounded-md border border-border p-3">
                                    <div className="flex gap-2">
                                        <select
                                            value={feat.icon}
                                            onChange={(e) => updateFeature(i, { icon: e.target.value })}
                                            className={`${field} max-w-[160px]`}
                                        >
                                            {ICON_KEYS.map((k) => (
                                                <option key={k} value={k}>{k}</option>
                                            ))}
                                        </select>
                                        <button
                                            type="button"
                                            onClick={() => removeFeature(i)}
                                            className={ghostButton}
                                            disabled={features.length <= featureField.min}
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                    <input
                                        value={feat.title}
                                        onChange={(e) => updateFeature(i, { title: e.target.value })}
                                        maxLength={40}
                                        placeholder="Título"
                                        className={field}
                                    />
                                    <textarea
                                        value={feat.description}
                                        onChange={(e) => updateFeature(i, { description: e.target.value })}
                                        maxLength={120}
                                        placeholder="Descripción"
                                        className={field}
                                    />
                                </div>
                            ))}
                            {features.length < featureField.max ? (
                                <button type="button" onClick={addFeature} className={ghostButton}>
                                    Agregar característica
                                </button>
                            ) : null}
                        </div>
                    ) : null}

                    <button disabled={busy} className={primaryButton}>
                        Generar imagen
                    </button>
                </form>

                {/* Publicación */}
                {image ? (
                    <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); publish(new FormData(e.currentTarget)); }}>
                        {platforms.length === 0 ? (
                            <p className="text-sm text-muted">
                                No tienes cuentas conectadas.{" "}
                                <a className="underline text-titles" href="/publicidad/conexiones">Conecta una aquí</a>.
                            </p>
                        ) : (
                            <label className={labelStyle}>
                                Red
                                <select
                                    value={platform}
                                    onChange={(e) => setPlatform(e.target.value as typeof platform)}
                                    className={field}
                                >
                                    {platforms.map((p) => (
                                        <option key={p} value={p}>{p}</option>
                                    ))}
                                </select>
                            </label>
                        )}

                        <label className={labelStyle}>
                            Texto de la publicación
                            <textarea name="caption" maxLength={1000} className={field} />
                        </label>

                        {platform === "whatsapp" ? (
                            <label className={labelStyle}>
                                WhatsApp destino (con lada de país)
                                <input name="phone" inputMode="numeric" className={field} />
                            </label>
                        ) : null}

                        <button disabled={busy || platforms.length === 0} className={primaryButton}>
                            Publicar
                        </button>
                        <a href={image.url} target="_blank" rel="noreferrer" className="underline text-sm">
                            Abrir imagen para descargar
                        </a>
                    </form>
                ) : null}
            </div>

            {/* Preview */}
            <div className="flex aspect-[4/5] items-center justify-center self-start overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                {image?.url ? (
                    <img src={image.url} alt="Vista del anuncio" className="h-full w-full object-contain" />
                ) : (
                    <p className="text-muted">Elige plantilla y llena los campos</p>
                )}
            </div>

            <p role="status" className="md:col-span-2 font-semibold">
                {busy ? "Trabajando…" : message}
            </p>
        </div>
    );
}