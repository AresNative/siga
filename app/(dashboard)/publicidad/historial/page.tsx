import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Image as ImageIcon } from "lucide-react";
import { getApiContext } from "@/lib/publicidad/context";
import { supabaseAdmin } from "@/lib/supabase/admin";
import {
    FacebookIcon,
    InstagramIcon,
    WhatsAppIcon,
} from "@/lib/publicidad/brand-icons";
import { RetryButton } from "./retry-button";

type SearchParams = Promise<{ status?: string }>;

const PLATFORM_ICON = {
    facebook: FacebookIcon,
    instagram: InstagramIcon,
    whatsapp: WhatsAppIcon,
} as const;

const PLATFORM_COLOR = {
    facebook: "text-[#1877F2]",
    instagram: "text-[#E4405F]",
    whatsapp: "text-[#25D366]",
} as const;

export default function HistorialPage({
    searchParams,
}: {
    searchParams: SearchParams;
}) {
    return (
        <Suspense fallback={<p className="text-muted">Cargando…</p>}>
            <HistorialData searchParams={searchParams} />
        </Suspense>
    );
}

async function HistorialData({ searchParams }: { searchParams: SearchParams }) {
    await connection();
    const ctx = await getApiContext();
    if (!ctx) return null;

    const { status } = await searchParams;
    const filter = status === "success" || status === "failed" ? status : "all";

    const admin = supabaseAdmin();
    let q = admin
        .from("publications")
        .select(
            `id, platform, status, caption, external_id, error, created_at, phone,
       image_id, connection_id,
       social_connections(id, external_account_name, external_account_id),
       generated_images(id, generated_path)`,
        )
        .eq("tenant_id", ctx.tenantId)
        .order("created_at", { ascending: false })
        .limit(50);

    if (filter !== "all") q = q.eq("status", filter);

    const { data, error } = await q;
    if (error) {
        return <p className="text-danger text-sm">Error al cargar: {error.message}</p>;
    }

    const pubs = data ?? [];

    const imagePaths = pubs
        .flatMap((p) => {
            const images = p.generated_images as unknown as
                | { generated_path?: string }
                | { generated_path?: string }[]
                | null;
            const image = Array.isArray(images) ? images[0] : images;
            return image?.generated_path ? [image.generated_path] : [];
        });

    const signedMap = new Map<string, string>();
    if (imagePaths.length > 0) {
        const { data: signed } = await admin.storage
            .from("publicidad-generated")
            .createSignedUrls(imagePaths, 3600);
        (signed ?? []).forEach((s) => {
            if (s.path && s.signedUrl) signedMap.set(s.path, s.signedUrl);
        });
    }

    const FilterTab = ({
        value,
        children,
    }: {
        value: "all" | "success" | "failed";
        children: React.ReactNode;
    }) => {
        const active =
            (value === "all" && filter === "all") || (value !== "all" && filter === value);
        const href =
            value === "all"
                ? "/publicidad/historial"
                : `/publicidad/historial?status=${value}`;
        return (
            <Link
                href={href}
                className={`px-3 py-1.5 text-sm rounded-full transition ${active
                        ? "bg-accent text-accent-contrast font-medium"
                        : "text-muted hover:bg-bg"
                    }`}
            >
                {children}
            </Link>
        );
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap">
                <h2 className="text-lg font-semibold text-text">Últimas publicaciones</h2>
                <div className="flex gap-1">
                    <FilterTab value="all">Todas</FilterTab>
                    <FilterTab value="success">Exitosas</FilterTab>
                    <FilterTab value="failed">Fallidas</FilterTab>
                </div>
            </div>

            {pubs.length === 0 ? (
                <div className="rounded-xl border border-border bg-card p-8 text-center">
                    <p className="text-sm text-muted">
                        No hay publicaciones {filter !== "all" ? "con este filtro" : "todavía"}.
                    </p>
                    <p className="text-xs text-muted mt-1">
                        <Link
                            href="/publicidad/crear"
                            className="text-accent hover:underline font-medium"
                        >
                            Crea tu primer anuncio
                        </Link>
                    </p>
                </div>
            ) : (
                <ul className="rounded-xl border border-border bg-card divide-y divide-border overflow-hidden">
                    {pubs.map((p) => {
                        const conn = (Array.isArray(p.social_connections)
                            ? p.social_connections[0]
                            : p.social_connections) as {
                                id: string;
                                external_account_name: string | null;
                                external_account_id: string;
                            } | null;
                        const img = (Array.isArray(p.generated_images)
                            ? p.generated_images[0]
                            : p.generated_images) as {
                                id: string;
                                generated_path: string;
                            } | null;
                        const imageUrl = img ? signedMap.get(img.generated_path) : undefined;
                        const platform = p.platform as "facebook" | "instagram" | "whatsapp";
                        const Icon = PLATFORM_ICON[platform];
                        const accountName =
                            conn?.external_account_name ??
                            conn?.external_account_id ??
                            "Cuenta desconectada";

                        return (
                            <li key={p.id} className="p-3 flex items-start gap-3">
                                <div className="w-16 h-16 rounded-lg bg-bg border border-border flex-shrink-0 overflow-hidden flex items-center justify-center">
                                    {imageUrl ? (
                                        <img src={imageUrl} alt="" className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon className="w-5 h-5 text-muted" />
                                    )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1">
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <Icon className={`w-4 h-4 ${PLATFORM_COLOR[platform]} flex-shrink-0`} />
                                        <span className="text-sm font-medium text-text truncate">
                                            {accountName}
                                        </span>
                                        <span
                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${p.status === "success"
                                                    ? "bg-success/10 text-success"
                                                    : "bg-danger/10 text-danger"
                                                }`}
                                        >
                                            {p.status === "success" ? (
                                                <>
                                                    <CheckCircle2 className="w-3 h-3" /> Publicado
                                                </>
                                            ) : (
                                                <>
                                                    <AlertCircle className="w-3 h-3" /> Falló
                                                </>
                                            )}
                                        </span>
                                        <time className="text-xs text-muted ml-auto whitespace-nowrap">
                                            {new Date(p.created_at).toLocaleString()}
                                        </time>
                                    </div>

                                    {p.caption ? (
                                        <p className="text-xs text-muted line-clamp-2">{p.caption}</p>
                                    ) : null}

                                    {p.phone ? (
                                        <p className="text-xs text-muted">
                                            Destino WhatsApp: <span className="font-mono">{p.phone}</span>
                                        </p>
                                    ) : null}

                                    {p.error ? (
                                        <div className="rounded-md bg-danger/10 p-2 text-xs text-danger break-words">
                                            {p.error}
                                        </div>
                                    ) : null}

                                    {p.external_id ? (
                                        <p className="text-xs text-muted font-mono truncate">
                                            ID: {p.external_id}
                                        </p>
                                    ) : null}

                                    {p.status === "failed" && img && (
                                        <RetryButton
                                            imageId={img.id}
                                            platform={platform}
                                            connectionId={conn?.id ?? null}
                                            caption={p.caption ?? ""}
                                            phone={p.phone ?? null}
                                        />
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}