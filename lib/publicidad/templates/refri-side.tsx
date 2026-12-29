import { FeatureRow } from "./primitives";
import type { TemplateDefinition, TemplateData } from "./types";

function LogoCircle({ initials }: { initials: string }) {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 130,
                height: 130,
                borderRadius: 999,
                border: "6px solid #E6B84A",
                background: "#0A2356",
            }}
        >
            <div style={{ fontSize: 48, fontWeight: 900, color: "#E6B84A", letterSpacing: -1 }}>
                {initials.slice(0, 3).toUpperCase()}
            </div>
        </div>
    );
}

function render(data: TemplateData) {
    const t = data.texts;
    const img = data.images;

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: "100%",
                background: "linear-gradient(180deg, #041E4F 0%, #0A3A8C 55%, #041E4F 100%)",
                color: "#FFFFFF",
                padding: "34px 40px",
                gap: 20,
            }}
        >
            {/* HEADER */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                {img.storeLogo ? (
                    <img src={img.storeLogo} alt="" style={{ width: 130, height: 130, objectFit: "contain" }} />
                ) : (
                    <LogoCircle initials={t.storeInitials || "JJ"} />
                )}

                <div
                    style={{
                        fontSize: 68,
                        fontWeight: 700,
                        color: "#FFFFFF",
                        letterSpacing: 2,
                        textAlign: "center",
                        lineHeight: 1.05,
                        flex: 1,
                        padding: "0 20px",
                        fontStyle: "italic",
                    }}
                >
                    {t.slogan}
                </div>

                {img.brandLogo ? (
                    <img src={img.brandLogo} alt="" style={{ width: 160, height: 100, objectFit: "contain" }} />
                ) : (
                    <div style={{ fontSize: 30, fontWeight: 900, color: "#E63946" }}>{t.brandName || ""}</div>
                )}
            </div>

            {/* MAIN: left panel + right product */}
            <div style={{ display: "flex", flex: 1, gap: 26 }}>
                {/* LEFT */}
                <div style={{ display: "flex", flexDirection: "column", width: 420, gap: 16 }}>
                    {/* Card producto */}
                    <div
                        style={{
                            background: "#FFFFFF",
                            color: "#0A2356",
                            borderRadius: 20,
                            padding: "20px 22px",
                            display: "flex",
                            flexDirection: "column",
                            gap: 8,
                        }}
                    >
                        <div style={{ fontSize: 40, fontWeight: 900, letterSpacing: -0.5 }}>{t.productName}</div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: "#0A2356", letterSpacing: 0.5 }}>
                            {t.productType}
                        </div>
                        <div
                            style={{
                                display: "flex",
                                alignSelf: "flex-start",
                                background: "#0A2356",
                                color: "#FFFFFF",
                                fontSize: 18,
                                fontWeight: 700,
                                padding: "6px 16px",
                                borderRadius: 999,
                                marginTop: 4,
                            }}
                        >
                            {t.model}
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#0A2356", marginTop: 4 }}>
                            {t.capacity}
                        </div>
                    </div>

                    {/* Card features */}
                    <div
                        style={{
                            background: "#FFFFFF",
                            color: "#0A2356",
                            borderRadius: 20,
                            padding: "18px 20px 6px 20px",
                            display: "flex",
                            flexDirection: "column",
                            flex: 1,
                        }}
                    >
                        {data.features.slice(0, 5).map((f, i) => (
                            <FeatureRow
                                key={i}
                                item={f}
                                iconColor="#FFFFFF"
                                iconBg="#0A2356"
                                titleColor="#0A2356"
                                descColor="#334769"
                            />
                        ))}
                        <div
                            style={{
                                display: "flex",
                                alignSelf: "flex-start",
                                background: "#0A2356",
                                color: "#FFFFFF",
                                fontSize: 16,
                                fontWeight: 700,
                                padding: "6px 14px",
                                borderRadius: 999,
                                letterSpacing: 1.2,
                                marginTop: -6,
                                marginBottom: 10,
                            }}
                        >
                            ESPECIFICACIONES
                        </div>
                    </div>
                </div>

                {/* RIGHT */}
                <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 14 }}>
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flex: 1,
                            padding: 24,
                            borderRadius: 28,
                            boxShadow: "0 0 90px 24px rgba(80,190,255,0.55)",
                        }}
                    >
                        <img src={img.productImage} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>

                    {/* Interior + callout */}
                    <div style={{ display: "flex", gap: 14 }}>
                        {img.interiorImage ? (
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: 210,
                                    height: 240,
                                    borderRadius: 20,
                                    border: "4px solid #FFFFFF",
                                    background: "#FFFFFF",
                                    overflow: "hidden",
                                    flexShrink: 0,
                                }}
                            >
                                <img src={img.interiorImage} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                            </div>
                        ) : null}
                        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 8, flex: 1 }}>
                            <div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 1.2 }}>{t.calloutTitle}</div>
                            <div style={{ fontSize: 16, color: "#CFE0FF", lineHeight: 1.3 }}>{t.calloutDesc}</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* BOTTOM: specs + price */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    border: "2px solid rgba(255,255,255,0.3)",
                    borderRadius: 24,
                    padding: "16px 26px",
                    gap: 20,
                }}
            >
                <div style={{ fontSize: 14, color: "#CFE0FF", letterSpacing: 1, maxWidth: 520, lineHeight: 1.25 }}>
                    {t.specsLine}
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                        <div style={{ fontSize: 84, fontWeight: 900, color: "#4DC4F0", letterSpacing: -2, lineHeight: 1 }}>
                            {t.price}
                        </div>
                        <div style={{ fontSize: 22, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1.2 }}>
                            {t.priceLabel}
                        </div>
                    </div>
                    <div style={{ fontSize: 18, color: "#CFE0FF" }}>{t.priceSublabel}</div>
                </div>
            </div>
        </div>
    );
}

export const refriSideTemplate: TemplateDefinition = {
    id: "refri-side",
    name: "Refrigerador Side by Side · panel técnico",
    description: "Panel de especificaciones a la izquierda, producto + interior a la derecha, precio al pie.",
    width: 1080,
    height: 1350,
    backgroundAsset: "refri-side-bg.jpg",
    fields: [
        { key: "storeLogo", type: "image", label: "Logo tienda (opcional)", removeBackground: false },
        { key: "storeInitials", type: "text", label: "Iniciales (fallback)", default: "JJ", maxLength: 3 },
        { key: "brandLogo", type: "image", label: "Logo marca (opcional)", removeBackground: false },
        { key: "brandName", type: "text", label: "Marca (fallback)", default: "ASI", maxLength: 20 },
        { key: "slogan", type: "text", label: "Frase superior", default: "ELEGANCIA EN TU HOGAR", maxLength: 40, required: true },

        { key: "productName", type: "text", label: "Producto", default: "REFRIGERADOR", maxLength: 25, required: true },
        { key: "productType", type: "text", label: "Tipo", default: "SIDE BY SIDE INVERTER QUATTRO", maxLength: 40 },
        { key: "model", type: "text", label: "Modelo", default: "MDRS710FGM46", maxLength: 25 },
        { key: "capacity", type: "text", label: "Capacidad", default: "20 PIES CÚBICOS", maxLength: 25 },

        { key: "features", type: "features", label: "Características", min: 3, max: 5, itemLabel: "Especificación" },

        { key: "productImage", type: "image", label: "Foto principal del producto", required: true, removeBackground: false },
        { key: "interiorImage", type: "image", label: "Foto de interior (opcional)", removeBackground: false },

        { key: "calloutTitle", type: "text", label: "Título del callout", default: "¡CON WIFI!", maxLength: 25 },
        { key: "calloutDesc", type: "text", label: "Descripción del callout", default: "Controla tu refrigerador desde cualquier lugar con MideaSmart Home.", maxLength: 80 },

        { key: "specsLine", type: "text", label: "Línea de especificaciones", default: "REFRIGERADOR MIDEA 20 PIES CÚBICOS 555L · MODELO MDRS710FGM46 Side by Side Inverter Quattro", maxLength: 120 },
        { key: "price", type: "text", label: "Precio", default: "$1,335", maxLength: 15, required: true },
        { key: "priceLabel", type: "text", label: "Etiqueta precio", default: "PAGO BIMESTRAL", maxLength: 30 },
        { key: "priceSublabel", type: "text", label: "Sublabel", default: "(24 pagos)", maxLength: 20 },
    ],
    render,
};