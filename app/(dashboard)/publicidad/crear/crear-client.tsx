"use client";

import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
    type ComponentType,
    type CSSProperties,
} from "react";
import {
    AlertCircle,
    CheckCircle2,
    Download,
    Image as ImageIcon,
    Loader2,
    Plus,
    RefreshCw,
    Trash2,
    Upload,
    Wand2,
    X,
} from "lucide-react";
import { TEMPLATE_LIST, TEMPLATES } from "@/lib/publicidad/templates";
import type {
    FeatureItem,
    TemplateDefinition,
    TemplateField,
} from "@/lib/publicidad/templates/types";
import { ICON_KEYS } from "@/lib/publicidad/templates/icons";

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

type Connection = {
    id: string;
    platform: "facebook" | "instagram" | "whatsapp";
    external_account_name: string | null;
    status: string;
};

type Platform = "facebook" | "instagram" | "whatsapp";

type FileState = {
    file: File;
    originalUrl: string;
    processedUrl?: string;
    status: "processing" | "ready" | "original" | "error";
    error?: string;
};

type BrandIconProps = { className?: string };

// ---------------------------------------------------------------------------
// Iconos de marca (SVG inline, sin dependencias)
// ---------------------------------------------------------------------------

function FacebookIcon({ className }: BrandIconProps) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M24 12.073c0-6.627-5.373-12-12-12S0 5.446 0 12.073c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
    );
}

function InstagramIcon({ className }: BrandIconProps) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
        </svg>
    );
}

function WhatsAppIcon({ className }: BrandIconProps) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
        </svg>
    );
}

// ---------------------------------------------------------------------------
// Constantes
// ---------------------------------------------------------------------------

const ACCEPT = "image/jpeg,image/png,image/webp";
const MAX_BYTES = 4 * 1024 * 1024;

const styles = {
    field:
        "w-full rounded-lg border border-border bg-card px-3 py-2.5 text-sm text-text placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition",
    label: "block text-sm font-medium text-text",
    hint: "text-xs text-muted",
    primary:
        "flex items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2 text-sm font-medium text-accent-contrast transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50",
    secondary:
        "flex items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-text transition-shadow hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50",
    danger:
        "flex items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-medium text-danger hover:bg-danger/10 transition disabled:cursor-not-allowed disabled:opacity-50",
    card: "rounded-xl border border-border bg-card p-4",
} as const;

const ICON_LABELS: Record<string, string> = {
    check: "Check",
    gota: "Gota",
    hoja: "Hoja",
    wifi: "WiFi",
    termometro: "Termómetro",
    hielo: "Hielo",
    cubo: "Cubo",
    escudo: "Escudo",
    energia: "Energía",
    agua: "Agua",
    estrella: "Estrella",
    reloj: "Reloj",
    camion: "Envío",
    corazon: "Corazón",
    ajustes: "Ajustes",
    chispas: "Chispas",
    ventilador: "Ventilador",
    viento: "Viento",
    sol: "Sol",
};

const PLATFORM_META: Record<
    Platform,
    { label: string; Icon: ComponentType<BrandIconProps>; color: string }
> = {
    facebook: { label: "Facebook", Icon: FacebookIcon, color: "text-[#1877F2]" },
    instagram: { label: "Instagram", Icon: InstagramIcon, color: "text-[#E4405F]" },
    whatsapp: { label: "WhatsApp", Icon: WhatsAppIcon, color: "text-[#25D366]" },
};

const CHECKERBOARD: CSSProperties = {
    backgroundImage:
        "linear-gradient(45deg, rgba(128,128,128,0.15) 25%, transparent 25%)," +
        "linear-gradient(-45deg, rgba(128,128,128,0.15) 25%, transparent 25%)," +
        "linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.15) 75%)," +
        "linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.15) 75%)",
    backgroundSize: "20px 20px",
    backgroundPosition: "0 0, 0 10px, 10px -10px, -10px 0px",
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function shouldRemoveBg(f: TemplateField): boolean {
    if (f.type !== "image") return false;
    if (f.removeBackground !== undefined) return f.removeBackground;
    const key = f.key.toLowerCase();
    if (key.includes("logo")) return false;
    if (key.includes("interior")) return false;
    return true;
}

function defaultsFor(tpl: TemplateDefinition) {
    const texts: Record<string, string> = {};
    const features: FeatureItem[] = [];
    for (const f of tpl.fields) {
        if ((f.type === "text" || f.type === "textarea") && f.default) {
            texts[f.key] = f.default;
        }
        if (f.type === "features" && f.min > 0) {
            while (features.length < f.min) {
                features.push({ icon: "check", title: "", description: "" });
            }
        }
    }
    return { texts, features };
}

async function removeBgClient(file: File): Promise<Blob> {
    const { removeBackground } = await import("@imgly/background-removal");
    return removeBackground(file, {
        output: { format: "image/png", quality: 1 },
    });
}

// ---------------------------------------------------------------------------
// Subcomponentes
// ---------------------------------------------------------------------------

function BeforeAfterSlider({ before, after }: { before: string; after: string }) {
    const [pos, setPos] = useState(50);
    const ref = useRef<HTMLDivElement>(null);

    const move = useCallback((clientX: number) => {
        if (!ref.current) return;
        const rect = ref.current.getBoundingClientRect();
        const x = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
        setPos(x);
    }, []);

    return (
        <div
            ref={ref}
            className="relative w-full h-full overflow-hidden cursor-ew-resize select-none touch-none"
            style={CHECKERBOARD}
            onPointerDown={(e) => {
                (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
                move(e.clientX);
            }}
            onPointerMove={(e) => {
                if (e.buttons === 1) move(e.clientX);
            }}
        >
            <img
                src={after}
                alt=""
                className="absolute inset-0 w-full h-full object-contain"
                draggable={false}
            />
            <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
            >
                <img
                    src={before}
                    alt=""
                    className="absolute inset-0 w-full h-full object-contain"
                    draggable={false}
                />
            </div>
            <div
                className="absolute top-0 bottom-0 w-0.5 bg-white shadow-lg pointer-events-none"
                style={{ left: `${pos}%` }}
            >
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white shadow-md border border-border flex items-center justify-center">
                    <div className="flex gap-0.5">
                        <span className="block w-0.5 h-3 bg-muted rounded" />
                        <span className="block w-0.5 h-3 bg-muted rounded" />
                    </div>
                </div>
            </div>
            <div className="absolute top-2 left-2 text-[10px] font-semibold bg-black/70 text-white px-1.5 py-0.5 rounded pointer-events-none">
                Original
            </div>
            <div className="absolute top-2 right-2 text-[10px] font-semibold bg-black/70 text-white px-1.5 py-0.5 rounded pointer-events-none">
                Sin fondo
            </div>
        </div>
    );
}

function ImageUploadField({
    field,
    state,
    onFile,
    onRemove,
    onRevert,
    onRetryBg,
}: {
    field: Extract<TemplateField, { type: "image" }>;
    state?: FileState;
    onFile: (file: File) => void;
    onRemove: () => void;
    onRevert: () => void;
    onRetryBg: () => void;
}) {
    const [dragging, setDragging] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);
    const preview = state?.processedUrl ?? state?.originalUrl;

    const pick = (file?: File) => {
        if (!file) return;
        const limit = field.maxBytes ?? MAX_BYTES;
        if (file.size > limit) {
            alert(`"${field.label}": el archivo supera ${Math.round(limit / 1024 / 1024)} MB`);
            return;
        }
        onFile(file);
    };

    return (
        <div className="space-y-2">
            <label className={styles.label}>
                {field.label}
                {field.required && <span className="text-danger ml-0.5">*</span>}
            </label>

            {!preview ? (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    onDragOver={(e) => {
                        e.preventDefault();
                        setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                        e.preventDefault();
                        setDragging(false);
                        pick(e.dataTransfer.files?.[0]);
                    }}
                    className={`w-full flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 transition cursor-pointer ${dragging
                            ? "border-accent bg-accent/5"
                            : "border-border hover:border-accent/50 hover:bg-bg"
                        }`}
                >
                    <Upload className="w-6 h-6 text-muted" />
                    <span className="text-sm text-text font-medium">
                        Arrastra una imagen o haz clic
                    </span>
                    <span className="text-xs text-muted">
                        JPG, PNG o WebP · máx. {Math.round((field.maxBytes ?? MAX_BYTES) / 1024 / 1024)} MB
                    </span>
                </button>
            ) : (
                <div className="relative rounded-lg border border-border bg-card overflow-hidden">
                    <div className="relative aspect-video" style={CHECKERBOARD}>
                        {state?.status === "processing" ? (
                            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70">
                                <Loader2 className="w-6 h-6 text-white animate-spin" />
                                <span className="text-xs text-white/90">Quitando fondo…</span>
                            </div>
                        ) : (
                            <img src={preview} alt="" className="w-full h-full object-contain" />
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 p-2 border-t border-border bg-card flex-wrap">
                        <div className="flex items-center gap-2 min-w-0">
                            {state?.status === "ready" && (
                                <span className="inline-flex items-center gap-1 text-xs text-success font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Fondo quitado
                                </span>
                            )}
                            {state?.status === "original" && (
                                <span className="text-xs text-muted">Imagen original</span>
                            )}
                            {state?.status === "error" && (
                                <span
                                    className="inline-flex items-center gap-1 text-xs text-danger font-medium"
                                    title={state.error}
                                >
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Error al quitar fondo
                                </span>
                            )}
                        </div>

                        <div className="flex items-center gap-1">
                            {state?.status === "ready" && state.processedUrl && (
                                <button
                                    type="button"
                                    onClick={onRevert}
                                    className={styles.danger}
                                    title="Usar la imagen original"
                                >
                                    Revertir
                                </button>
                            )}
                            {state?.status === "error" && (
                                <button
                                    type="button"
                                    onClick={onRetryBg}
                                    className={styles.danger}
                                    title="Reintentar quitar fondo"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    Reintentar
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => inputRef.current?.click()}
                                className={styles.secondary}
                                title="Cambiar imagen"
                            >
                                Cambiar
                            </button>
                            <button
                                type="button"
                                onClick={onRemove}
                                className={styles.danger}
                                title="Quitar imagen"
                                aria-label="Quitar imagen"
                            >
                                <Trash2 className="w-3.5 h-3.5" />
                            </button>
                        </div>
                    </div>

                    {state?.status === "error" && state.error && (
                        <div className="px-3 py-2 border-t border-border bg-danger/10">
                            <p className="text-xs text-danger break-words">{state.error}</p>
                        </div>
                    )}
                </div>
            )}

            <input
                ref={inputRef}
                type="file"
                accept={ACCEPT}
                className="hidden"
                onChange={(e) => {
                    pick(e.target.files?.[0]);
                    e.target.value = "";
                }}
            />

            {field.help && <p className={styles.hint}>{field.help}</p>}
        </div>
    );
}

function FeatureEditor({
    items,
    min,
    max,
    onChange,
}: {
    items: FeatureItem[];
    min: number;
    max: number;
    onChange: (items: FeatureItem[]) => void;
}) {
    const update = (i: number, patch: Partial<FeatureItem>) =>
        onChange(items.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
    const add = () => {
        if (items.length >= max) return;
        onChange([...items, { icon: "check", title: "", description: "" }]);
    };
    const remove = (i: number) => {
        if (items.length <= min) return;
        onChange(items.filter((_, idx) => idx !== i));
    };

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <label className={styles.label}>Características destacadas</label>
                <span className="text-xs text-muted">
                    {items.length} / {max}
                </span>
            </div>

            {items.length === 0 && (
                <div className="rounded-lg border border-dashed border-border p-4 text-center">
                    <p className="text-sm text-muted">Aún no hay características</p>
                    <button type="button" onClick={add} className={`${styles.secondary} mt-2`}>
                        <Plus className="w-4 h-4" />
                        Añadir la primera
                    </button>
                </div>
            )}

            {items.map((feat, i) => (
                <div key={i} className="rounded-lg border border-border bg-card p-3 space-y-2">
                    <div className="flex items-center gap-2">
                        <select
                            value={feat.icon}
                            onChange={(e) => update(i, { icon: e.target.value })}
                            className={`${styles.field} max-w-[160px]`}
                            aria-label="Icono"
                        >
                            {ICON_KEYS.map((k) => (
                                <option key={k} value={k}>
                                    {ICON_LABELS[k] ?? k}
                                </option>
                            ))}
                        </select>
                        <button
                            type="button"
                            onClick={() => remove(i)}
                            disabled={items.length <= min}
                            className={styles.danger}
                            title="Quitar característica"
                            aria-label="Quitar característica"
                        >
                            <Trash2 className="w-3.5 h-3.5" />
                        </button>
                    </div>
                    <input
                        value={feat.title}
                        onChange={(e) => update(i, { title: e.target.value })}
                        maxLength={40}
                        placeholder="Título (ej. CICLO AHORRO DE AGUA)"
                        className={styles.field}
                    />
                    <textarea
                        value={feat.description}
                        onChange={(e) => update(i, { description: e.target.value })}
                        maxLength={120}
                        placeholder="Descripción breve (opcional)"
                        rows={2}
                        className={styles.field}
                    />
                </div>
            ))}

            {items.length > 0 && items.length < max && (
                <button type="button" onClick={add} className={styles.secondary}>
                    <Plus className="w-4 h-4" />
                    Añadir característica
                </button>
            )}
        </div>
    );
}

// ---------------------------------------------------------------------------
// Componente principal
// ---------------------------------------------------------------------------

export function CrearClient({ connections }: { connections: Connection[] }) {
    const [templateId, setTemplateId] = useState(TEMPLATE_LIST[0].id);
    const tpl = TEMPLATES[templateId];

    const [texts, setTexts] = useState<Record<string, string>>(
        () => defaultsFor(TEMPLATES[TEMPLATE_LIST[0].id]).texts,
    );
    const [features, setFeatures] = useState<FeatureItem[]>(
        () => defaultsFor(TEMPLATES[TEMPLATE_LIST[0].id]).features,
    );
    const [fileStates, setFileStates] = useState<Record<string, FileState>>({});

    const [image, setImage] = useState<{ imageId: string; url: string } | null>(null);

    const [caption, setCaption] = useState("");
    const [phone, setPhone] = useState("");
    const [selectedPlatforms, setSelectedPlatforms] = useState<Set<Platform>>(new Set());

    const [busy, setBusy] = useState(false);
    const [status, setStatus] = useState<{ type: "idle" | "ok" | "error"; text: string }>({
        type: "idle",
        text: "",
    });

    const genRef = useRef(0);

    const prevTemplateRef = useRef(templateId);
    useEffect(() => {
        if (prevTemplateRef.current === templateId) return;
        prevTemplateRef.current = templateId;
        genRef.current++;

        const d = defaultsFor(tpl);
        setTexts(d.texts);
        setFeatures(d.features);
        setFileStates({});
        setImage(null);
        setCaption("");
        setPhone("");
        setSelectedPlatforms(new Set());
        setStatus({ type: "idle", text: "" });
    }, [templateId, tpl]);

    const cleanupRef = useRef<Record<string, FileState>>({});
    useEffect(() => {
        cleanupRef.current = fileStates;
    }, [fileStates]);
    useEffect(() => {
        return () => {
            Object.values(cleanupRef.current).forEach((st) => {
                URL.revokeObjectURL(st.originalUrl);
                if (st.processedUrl) URL.revokeObjectURL(st.processedUrl);
            });
        };
    }, []);

    const activeConnections = useMemo(
        () => connections.filter((c) => c.status === "active"),
        [connections],
    );
    const availablePlatforms = useMemo(
        () => Array.from(new Set(activeConnections.map((c) => c.platform))) as Platform[],
        [activeConnections],
    );

    const call = useCallback(async (url: string, init: RequestInit) => {
        const res = await fetch(url, { ...init, credentials: "same-origin" });
        const json = await res.json().catch(() => ({ error: "El servidor no respondió bien" }));
        if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
        return json;
    }, []);

    const processFile = useCallback(async (field: TemplateField, file: File) => {
        const myGen = genRef.current;
        const originalUrl = URL.createObjectURL(file);

        if (!shouldRemoveBg(field)) {
            setFileStates((prev) => ({
                ...prev,
                [field.key]: { file, originalUrl, status: "original" },
            }));
            return;
        }

        setFileStates((prev) => ({
            ...prev,
            [field.key]: { file, originalUrl, status: "processing" },
        }));

        try {
            const blob = await removeBgClient(file);
            if (myGen !== genRef.current) return;

            const processedUrl = URL.createObjectURL(blob);
            setFileStates((prev) => ({
                ...prev,
                [field.key]: { file, originalUrl, processedUrl, status: "ready" },
            }));
        } catch (e) {
            if (myGen !== genRef.current) return;
            setFileStates((prev) => ({
                ...prev,
                [field.key]: {
                    file,
                    originalUrl,
                    status: "error",
                    error: (e as Error).message,
                },
            }));
        }
    }, []);

    const handleFile = useCallback(
        (field: TemplateField, file: File) => {
            setFileStates((prev) => {
                const old = prev[field.key];
                if (old) {
                    URL.revokeObjectURL(old.originalUrl);
                    if (old.processedUrl) URL.revokeObjectURL(old.processedUrl);
                }
                return prev;
            });
            setImage(null);
            setStatus({ type: "idle", text: "" });
            processFile(field, file);
        },
        [processFile],
    );

    const removeFile = (key: string) => {
        setFileStates((prev) => {
            const existing = prev[key];
            if (existing) {
                URL.revokeObjectURL(existing.originalUrl);
                if (existing.processedUrl) URL.revokeObjectURL(existing.processedUrl);
            }
            const next = { ...prev };
            delete next[key];
            return next;
        });
        setImage(null);
    };

    const revertBg = (key: string) => {
        setFileStates((prev) => {
            const existing = prev[key];
            if (!existing) return prev;
            if (existing.processedUrl) URL.revokeObjectURL(existing.processedUrl);
            return {
                ...prev,
                [key]: { ...existing, processedUrl: undefined, status: "original" },
            };
        });
    };

    const retryBg = (key: string) => {
        const existing = fileStates[key];
        const field = tpl.fields.find((f) => f.key === key);
        if (!existing || !field) return;
        processFile(field, existing.file);
    };

    const generate = async () => {
        const missing: string[] = [];
        for (const f of tpl.fields) {
            if (f.type === "image" && f.required) {
                const st = fileStates[f.key];
                if (!st || st.status === "processing") missing.push(f.label);
            }
            if ((f.type === "text" || f.type === "textarea") && f.required) {
                if (!texts[f.key]?.trim()) missing.push(f.label);
            }
        }
        if (missing.length) {
            setStatus({ type: "error", text: `Faltan: ${missing.join(", ")}` });
            return;
        }

        if (Object.values(fileStates).some((s) => s.status === "processing")) {
            setStatus({ type: "error", text: "Espera a que termine de procesarse el fondo" });
            return;
        }

        setBusy(true);
        setStatus({ type: "idle", text: "" });
        setImage(null);

        try {
            const fd = new FormData();
            fd.set("template", tpl.id);
            fd.set("payload", JSON.stringify({ texts, features }));

            for (const [key, st] of Object.entries(fileStates)) {
                if (st.processedUrl && st.status === "ready") {
                    const blob = await fetch(st.processedUrl).then((r) => r.blob());
                    fd.set(`file_${key}`, new File([blob], "image.png", { type: "image/png" }));
                } else if (st.file) {
                    fd.set(`file_${key}`, st.file);
                }
            }

            const json = await call("/api/publicidad/generate", { method: "POST", body: fd });
            setImage({ imageId: json.imageId, url: json.url });
            setStatus({ type: "ok", text: "Imagen generada. Ya puedes publicarla." });

            if (selectedPlatforms.size === 0 && availablePlatforms.length > 0) {
                setSelectedPlatforms(new Set([availablePlatforms[0]]));
            }
        } catch (e) {
            setStatus({ type: "error", text: (e as Error).message });
        } finally {
            setBusy(false);
        }
    };

    const publish = async () => {
        if (!image) return;
        if (selectedPlatforms.size === 0) {
            setStatus({ type: "error", text: "Selecciona al menos una red" });
            return;
        }
        if (selectedPlatforms.has("whatsapp") && !phone.trim()) {
            setStatus({ type: "error", text: "Indica el teléfono destino para WhatsApp" });
            return;
        }

        setBusy(true);
        setStatus({ type: "idle", text: "" });

        const results: { platform: Platform; ok: boolean; error?: string }[] = [];
        for (const platform of Array.from(selectedPlatforms)) {
            try {
                await call("/api/publicidad/publish", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        imageId: image.imageId,
                        platform,
                        caption,
                        phone: platform === "whatsapp" ? phone.replace(/\D/g, "") : undefined,
                    }),
                });
                results.push({ platform, ok: true });
            } catch (e) {
                results.push({ platform, ok: false, error: (e as Error).message });
            }
        }

        const okCount = results.filter((r) => r.ok).length;
        const failCount = results.filter((r) => !r.ok).length;

        if (failCount === 0) {
            setStatus({
                type: "ok",
                text: `Publicado en ${results.map((r) => PLATFORM_META[r.platform].label).join(", ")}`,
            });
        } else if (okCount === 0) {
            setStatus({
                type: "error",
                text: results
                    .map((r) => `${PLATFORM_META[r.platform].label}: ${r.error}`)
                    .join(" · "),
            });
        } else {
            setStatus({
                type: "ok",
                text: `Publicado en ${okCount} de ${results.length}. Falló: ${results
                    .filter((r) => !r.ok)
                    .map((r) => PLATFORM_META[r.platform].label)
                    .join(", ")}`,
            });
        }
        setBusy(false);
    };

    const togglePlatform = (p: Platform) =>
        setSelectedPlatforms((prev) => {
            const next = new Set(prev);
            if (next.has(p)) next.delete(p);
            else next.add(p);
            return next;
        });

    const resetAll = () => {
        genRef.current++;
        Object.values(fileStates).forEach((st) => {
            URL.revokeObjectURL(st.originalUrl);
            if (st.processedUrl) URL.revokeObjectURL(st.processedUrl);
        });
        const d = defaultsFor(tpl);
        setTexts(d.texts);
        setFeatures(d.features);
        setFileStates({});
        setImage(null);
        setCaption("");
        setPhone("");
        setSelectedPlatforms(new Set());
        setStatus({ type: "idle", text: "" });
    };

    const primaryImageField = tpl.fields.find(
        (f): f is Extract<TemplateField, { type: "image" }> =>
            f.type === "image" &&
            (f.required ||
                f.key.toLowerCase().includes("product") ||
                f.key.toLowerCase().includes("main")),
    );
    const primaryState = primaryImageField ? fileStates[primaryImageField.key] : undefined;

    const featureField = tpl.fields.find((f) => f.type === "features") as
        | Extract<TemplateField, { type: "features" }>
        | undefined;

    const isProcessingBg = Object.values(fileStates).some((s) => s.status === "processing");

    return (
        <div className="grid gap-6 lg:grid-cols-5">
            <div className="space-y-6 lg:col-span-3">
                {/* Paso 1: Plantilla */}
                <section className={styles.card}>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-sm font-semibold text-text flex items-center gap-2">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-accent-contrast text-xs font-semibold">
                                1
                            </span>
                            Elige la plantilla
                        </h2>
                        <button
                            type="button"
                            onClick={resetAll}
                            disabled={busy}
                            className={styles.secondary}
                            title="Limpiar todo el formulario"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Reiniciar
                        </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                        {TEMPLATE_LIST.map((t) => {
                            const active = t.id === templateId;
                            return (
                                <button
                                    key={t.id}
                                    type="button"
                                    onClick={() => setTemplateId(t.id)}
                                    aria-pressed={active}
                                    className={`text-left rounded-xl border-2 p-3 transition-shadow ${active
                                            ? "border-accent bg-accent/5"
                                            : "border-border hover:border-accent/50 hover:shadow-sm"
                                        }`}
                                >
                                    <div className="text-sm font-semibold text-text">{t.name}</div>
                                    <div className="text-xs text-muted mt-0.5 line-clamp-2">{t.description}</div>
                                </button>
                            );
                        })}
                    </div>
                </section>

                {/* Paso 2: Contenido */}
                <section className={styles.card}>
                    <h2 className="text-sm font-semibold text-text mb-4 flex items-center gap-2">
                        <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-accent-contrast text-xs font-semibold">
                            2
                        </span>
                        Contenido del anuncio
                    </h2>

                    <form
                        className="space-y-4"
                        onSubmit={(e) => {
                            e.preventDefault();
                            generate();
                        }}
                    >
                        {tpl.fields
                            .filter((f): f is Extract<TemplateField, { type: "image" }> => f.type === "image")
                            .map((f) => (
                                <ImageUploadField
                                    key={f.key}
                                    field={f}
                                    state={fileStates[f.key]}
                                    onFile={(file) => handleFile(f, file)}
                                    onRemove={() => removeFile(f.key)}
                                    onRevert={() => revertBg(f.key)}
                                    onRetryBg={() => retryBg(f.key)}
                                />
                            ))}

                        {tpl.fields
                            .filter(
                                (f): f is Extract<TemplateField, { type: "text" } | { type: "textarea" }> =>
                                    f.type === "text" || f.type === "textarea"
                            )
                            .map((f) => {
                                if (f.type === "text") {
                                    return (
                                        <div key={f.key}>
                                            <label htmlFor={`field-${f.key}`} className={styles.label}>
                                                {f.label}
                                                {f.required && <span className="text-danger ml-0.5">*</span>}
                                            </label>
                                            <input
                                                id={`field-${f.key}`}
                                                value={texts[f.key] ?? ""}
                                                onChange={(e) => setTexts((p) => ({ ...p, [f.key]: e.target.value }))}
                                                maxLength={f.maxLength}
                                                placeholder={f.placeholder}
                                                className={`${styles.field} mt-1`}
                                            />
                                            {f.maxLength && (
                                                <p className={`${styles.hint} mt-1 text-right`}>
                                                    {(texts[f.key] ?? "").length} / {f.maxLength}
                                                </p>
                                            )}
                                        </div>
                                    );
                                }
                                return (
                                    <div key={f.key}>
                                        <label htmlFor={`field-${f.key}`} className={styles.label}>
                                            {f.label}
                                            {f.required && <span className="text-danger ml-0.5">*</span>}
                                        </label>
                                        <textarea
                                            id={`field-${f.key}`}
                                            value={texts[f.key] ?? ""}
                                            onChange={(e) => setTexts((p) => ({ ...p, [f.key]: e.target.value }))}
                                            maxLength={f.maxLength}
                                            placeholder={f.placeholder}
                                            rows={2}
                                            className={`${styles.field} mt-1`}
                                        />
                                    </div>
                                );
                            })}

                        {featureField && (
                            <FeatureEditor
                                items={features}
                                min={featureField.min}
                                max={featureField.max}
                                onChange={setFeatures}
                            />
                        )}

                        {status.text && (
                            <div
                                className={`flex items-start gap-2 rounded-lg p-3 text-sm ${status.type === "ok"
                                        ? "bg-success/10 text-success"
                                        : status.type === "error"
                                            ? "bg-danger/10 text-danger"
                                            : "bg-bg text-muted"
                                    }`}
                                role="status"
                            >
                                {status.type === "ok" && (
                                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                                )}
                                {status.type === "error" && (
                                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                                )}
                                <span className="flex-1">{status.text}</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={busy || isProcessingBg}
                            className={`${styles.primary} w-full`}
                        >
                            {busy ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Generando…
                                </>
                            ) : isProcessingBg ? (
                                <>
                                    <Loader2 className="w-4 h-4 animate-spin" /> Procesando fondo…
                                </>
                            ) : (
                                <>
                                    <Wand2 className="w-4 h-4" /> Generar imagen
                                </>
                            )}
                        </button>
                    </form>
                </section>

                {/* Paso 3: Publicar */}
                {image && (
                    <section className={styles.card}>
                        <h2 className="text-sm font-semibold text-text mb-4 flex items-center gap-2">
                            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-accent text-accent-contrast text-xs font-semibold">
                                3
                            </span>
                            Publicar
                        </h2>

                        {availablePlatforms.length === 0 ? (
                            <div className="text-sm text-muted">
                                No tienes cuentas conectadas todavía.{" "}
                                <a
                                    href="/publicidad/conexiones"
                                    className="text-accent underline font-medium"
                                >
                                    Conecta una cuenta
                                </a>{" "}
                                para poder publicar.
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div>
                                    <label className={styles.label}>Redes</label>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {availablePlatforms.map((p) => {
                                            const meta = PLATFORM_META[p];
                                            const Icon = meta.Icon;
                                            const active = selectedPlatforms.has(p);
                                            return (
                                                <button
                                                    key={p}
                                                    type="button"
                                                    onClick={() => togglePlatform(p)}
                                                    aria-pressed={active}
                                                    className={`inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-sm font-medium transition-shadow ${active
                                                            ? "border-accent bg-accent/5 text-text"
                                                            : "border-border text-muted hover:border-accent/50 hover:shadow-sm"
                                                        }`}
                                                >
                                                    <Icon
                                                        className={`w-4 h-4 ${active ? meta.color : ""}`}
                                                    />
                                                    {meta.label}
                                                    {active && <CheckCircle2 className="w-4 h-4 text-accent" />}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="caption" className={styles.label}>
                                        Texto de la publicación
                                    </label>
                                    <textarea
                                        id="caption"
                                        value={caption}
                                        onChange={(e) => setCaption(e.target.value)}
                                        maxLength={2200}
                                        rows={3}
                                        placeholder="Ej. Lavadora Midea 22 kg con panel digital. ¡Precio especial este mes!"
                                        className={`${styles.field} mt-1`}
                                    />
                                    <p className={`${styles.hint} mt-1 text-right`}>{caption.length} / 2200</p>
                                </div>

                                {selectedPlatforms.has("whatsapp") && (
                                    <div>
                                        <label htmlFor="phone" className={styles.label}>
                                            WhatsApp destino <span className="text-danger ml-0.5">*</span>
                                        </label>
                                        <input
                                            id="phone"
                                            value={phone}
                                            onChange={(e) => setPhone(e.target.value)}
                                            inputMode="numeric"
                                            placeholder="526461234567"
                                            className={`${styles.field} mt-1`}
                                        />
                                        <p className={`${styles.hint} mt-1`}>
                                            Con lada de país. Ej. 52 para México.
                                        </p>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={publish}
                                    disabled={busy || selectedPlatforms.size === 0}
                                    className={`${styles.primary} w-full`}
                                >
                                    {busy ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" /> Publicando…
                                        </>
                                    ) : (
                                        <>
                                            <Upload className="w-4 h-4" />
                                            {selectedPlatforms.size === 0
                                                ? "Selecciona una red"
                                                : `Publicar en ${Array.from(selectedPlatforms)
                                                    .map((p) => PLATFORM_META[p].label)
                                                    .join(" + ")}`}
                                        </>
                                    )}
                                </button>

                                <div className="flex items-center justify-between pt-2 border-t border-border">
                                    <a
                                        href={image.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1.5 text-sm text-accent hover:underline font-medium"
                                    >
                                        <Download className="w-4 h-4" />
                                        Descargar imagen
                                    </a>
                                </div>
                            </div>
                        )}
                    </section>
                )}
            </div>

            {/* Columna derecha: preview */}
            <div className="lg:col-span-2">
                <div className="lg:sticky lg:top-6 space-y-4">
                    <div className="rounded-xl border border-border bg-card shadow-sm overflow-hidden">
                        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border bg-bg">
                            <span className="text-xs font-semibold text-text uppercase tracking-wider">
                                {image
                                    ? "Resultado"
                                    : primaryState?.processedUrl
                                        ? "Comparador"
                                        : "Vista previa"}
                            </span>
                            {image && (
                                <button
                                    type="button"
                                    onClick={() => setImage(null)}
                                    className="text-xs text-muted hover:text-text inline-flex items-center gap-1 transition"
                                    title="Volver a la vista previa"
                                >
                                    <X className="w-3 h-3" />
                                    Cerrar resultado
                                </button>
                            )}
                        </div>

                        <div className="aspect-[4/5] bg-bg relative">
                            {image ? (
                                <img
                                    src={image.url}
                                    alt="Anuncio generado"
                                    className="absolute inset-0 w-full h-full object-contain"
                                />
                            ) : primaryState?.status === "processing" ? (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/70">
                                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                                    <p className="text-sm text-white/95">Quitando fondo…</p>
                                    <p className="text-xs text-white/70">
                                        La primera vez puede tardar unos segundos
                                    </p>
                                </div>
                            ) : primaryState?.processedUrl &&
                                primaryState?.originalUrl &&
                                primaryImageField &&
                                shouldRemoveBg(primaryImageField) ? (
                                <BeforeAfterSlider
                                    before={primaryState.originalUrl}
                                    after={primaryState.processedUrl}
                                />
                            ) : primaryState?.originalUrl ? (
                                <img
                                    src={primaryState.originalUrl}
                                    alt="Vista previa"
                                    className="absolute inset-0 w-full h-full object-contain"
                                />
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
                                    <div className="w-12 h-12 rounded-full bg-card border border-border flex items-center justify-center">
                                        <ImageIcon className="w-6 h-6 text-muted" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-text">Sin imagen todavía</p>
                                        <p className="text-xs text-muted mt-1">
                                            Sube una foto del producto para empezar
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {primaryState?.processedUrl && !image && (
                            <div className="px-4 py-2 border-t border-border bg-bg">
                                <p className="text-xs text-muted text-center">← Desliza para comparar →</p>
                            </div>
                        )}
                    </div>

                    {!image && (
                        <div className="rounded-lg border border-border bg-card p-3 space-y-1.5">
                            <p className="text-xs font-semibold text-text">
                                Consejos para mejores resultados
                            </p>
                            <ul className="text-xs text-muted space-y-0.5">
                                <li>• Fotos con buena iluminación y el producto completo</li>
                                <li>• El fondo se elimina automáticamente en productos</li>
                                <li>• Los logos y fotos de interior no se modifican</li>
                                <li>• La primera vez puede tardar unos segundos</li>
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}