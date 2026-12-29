import { FeatureColumn, PriceBlock } from "./primitives";
import type { TemplateDefinition, TemplateData } from "./types";
import { Check } from "lucide-react";

function LogoFallback({ initials }: { initials: string }) {
    return (
        <div
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 110,
                height: 110,
                borderRadius: 999,
                border: "6px solid #E6B84A",
                background: "#0A2B6B",
            }}
        >
            <div style={{ fontSize: 44, fontWeight: 900, color: "#E6B84A", letterSpacing: -1 }}>
                {initials.slice(0, 3).toUpperCase()}
            </div>
        </div>
    );
}

function BrandFallback({ name }: { name: string }) {
    if (!name) return <div />;
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 999, background: "#2ECC71", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <Check size={26} color="#fff" strokeWidth={3} />
            </div>
            <div style={{ fontSize: 34, fontWeight: 900, color: "#E63946", letterSpacing: -1 }}>
                {name}
            </div>
        </div>
    );
}

function render(data: TemplateData) {
    const t = data.texts;
    const img = data.images;
    const feats = [data.features[0], data.features[1]];

    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: "100%",
                background: "linear-gradient(180deg, #06307A 0%, #0A46A8 45%, #0A2F73 100%)",
                color: "#FFFFFF",
                padding: 0,
            }}
        >
            {/* HEADER */}
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "30px 40px",
                    borderBottom: "2px solid rgba(255,255,255,0.18)",
                }}
            >
                {img.storeLogo ? (
                    <img src={img.storeLogo} alt="" style={{ width: 110, height: 110, objectFit: "contain" }} />
                ) : (
                    <LogoFallback initials={t.storeInitials || "ASI"} />
                )}
                <div
                    style={{
                        fontSize: 44,
                        fontWeight: 700,
                        letterSpacing: 2,
                        textAlign: "center",
                        flex: 1,
                        padding: "0 20px",
                        lineHeight: 1.05,
                    }}
                >
                    {t.slogan}
                </div>
                {img.brandLogo ? (
                    <img src={img.brandLogo} alt="" style={{ width: 130, height: 90, objectFit: "contain" }} />
                ) : (
                    <BrandFallback name={t.brandName || ""} />
                )}
            </div>

            {/* MAIN */}
            <div style={{ display: "flex", flex: 1, padding: "30px 40px", gap: 30 }}>
                {/* LEFT: producto */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "55%",
                        padding: 12,
                    }}
                >
                    <div
                        style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "100%",
                            height: "100%",
                            padding: 24,
                            borderRadius: 40,
                            boxShadow: "0 0 90px 24px rgba(80,190,255,0.55)",
                        }}
                    >
                        <img src={img.productImage} alt="" style={{ maxWidth: "100%", maxHeight: 820, objectFit: "contain" }} />
                    </div>
                </div>

                {/* RIGHT: info */}
                <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 16 }}>
                    {t.productBadge ? (
                        <div
                            style={{
                                display: "flex",
                                alignSelf: "flex-start",
                                background: "#4DC4F0",
                                color: "#FFFFFF",
                                fontSize: 26,
                                fontWeight: 800,
                                padding: "10px 26px",
                                borderRadius: 999,
                                letterSpacing: 1.5,
                            }}
                        >
                            {t.productBadge}
                        </div>
                    ) : null}

                    <div style={{ fontSize: 68, fontWeight: 900, lineHeight: 1.02, letterSpacing: -1 }}>
                        {t.productName}
                    </div>

                    <div style={{ height: 4, width: 180, background: "#4DC4F0", marginTop: 4, marginBottom: 6 }} />

                    {t.productSubtitle ? (
                        <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: 1, lineHeight: 1.25 }}>
                            {t.productSubtitle}
                        </div>
                    ) : null}

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
                        {img.brandLogo ? (
                            <img src={img.brandLogo} alt="" style={{ width: 240, height: 120, objectFit: "contain" }} />
                        ) : (
                            <div style={{ fontSize: 76, fontWeight: 800, color: "#7EC8FF", letterSpacing: -2 }}>
                                {t.brandName || ""}
                            </div>
                        )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 14 }}>
                        <PriceBlock
                            amount={t.price}
                            label={t.priceLabel}
                            sublabel={t.priceSublabel}
                            color="#FFFFFF"
                            bg="#3FB6E8"
                            amountSize={84}
                            labelSize={24}
                            sublabelSize={22}
                        />
                    </div>
                </div>
            </div>

            {/* FOOTER: foto secundaria + 2 features */}
            <div
                style={{
                    display: "flex",
                    background: "#0E3F9C",
                    padding: "24px 40px",
                    gap: 30,
                    alignItems: "center",
                    height: 300,
                }}
            >
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 280,
                        height: 260,
                        background: "#FFFFFF",
                        borderRadius: 16,
                        padding: 12,
                        flexShrink: 0,
                    }}
                >
                    {img.secondaryImage ? (
                        <img src={img.secondaryImage} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    ) : null}
                </div>

                <div style={{ display: "flex", flex: 1, justifyContent: "space-around", gap: 20 }}>
                    {feats.map((f, i) => (
                        f ? (
                            <FeatureColumn
                                key={i}
                                item={f}
                                iconColor="#FFFFFF"
                                iconBg="#0E3F9C"
                                titleColor="#FFFFFF"
                                descColor="#CFE0FF"
                                size={96}
                            />
                        ) : null
                    ))}
                </div>
            </div>
        </div>
    );
}

export const asiElectroTemplate: TemplateDefinition = {
    id: "asi-electro",
    name: "Electrodoméstico · estilo ASI",
    description: "Producto grande con 2 características destacadas, precio y foto secundaria.",
    width: 1080,
    height: 1350,
    backgroundAsset: "asi-electro.jpg",
    fields: [
        { key: "storeLogo", type: "image", label: "Logo de la tienda (opcional)", help: "PNG con fondo transparente, máx 500 KB.", removeBackground: false },
        { key: "storeInitials", type: "text", label: "Iniciales (fallback del logo)", default: "JJ", maxLength: 3 },
        { key: "slogan", type: "text", label: "Frase superior", default: "ELEGANCIA EN TU HOGAR", maxLength: 40, required: true },
        { key: "brandLogo", type: "image", label: "Logo de la marca (opcional)", help: "Ej. mabe, Midea, LG.", removeBackground: false },
        { key: "brandName", type: "text", label: "Marca (texto de fallback)", default: "mabe", maxLength: 20 },

        { key: "productImage", type: "image", label: "Foto principal del producto", required: true, help: "PNG con transparencia recomendado.", removeBackground: false },
        { key: "productBadge", type: "text", label: "Badge superior", default: "LAVADORA", maxLength: 20 },
        { key: "productName", type: "text", label: "Nombre del producto", default: "AUTOMÁTICA 22 KG", maxLength: 40, required: true },
        { key: "productSubtitle", type: "text", label: "Subtítulo", default: "CON PANEL DIGITAL Y TAPA DE CRISTAL", maxLength: 60 },

        { key: "price", type: "text", label: "Precio", default: "$997.00", maxLength: 15, required: true },
        { key: "priceLabel", type: "text", label: "Etiqueta del precio", default: "PAGO BIMESTRAL", maxLength: 25 },
        { key: "priceSublabel", type: "text", label: "Sublabel del precio", default: "(24 pagos)", maxLength: 20 },

        { key: "secondaryImage", type: "image", label: "Foto secundaria (opcional)", help: "Se muestra pequeña abajo a la izquierda.", removeBackground: false },

        { key: "features", type: "features", label: "Características destacadas", min: 0, max: 2, itemLabel: "Característica" },
    ],
    render,
};