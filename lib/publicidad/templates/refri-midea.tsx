import { PriceBlock } from "./primitives";
import type { TemplateDefinition, TemplateData } from "./types";

function DetailColumn({ img, caption }: { img?: string; caption: string }) {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 300 }}>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "100%",
                    height: 200,
                    background: "#FFFFFF",
                    borderRadius: 8,
                    padding: 10,
                    border: "4px solid #4DC4F0",
                }}
            >
                {img ? <img src={img} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} /> : null}
            </div>
            <div style={{ fontSize: 17, color: "#FFFFFF", fontStyle: "italic", lineHeight: 1.2 }}>
                {caption}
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
                background:
                    "radial-gradient(circle at 65% 45%, #1C4A9C 0%, #0A2356 45%, #04102B 100%)",
                color: "#FFFFFF",
                padding: "30px 40px",
                position: "relative",
            }}
        >
            {/* HEADER */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", paddingBottom: 14 }}>
                <div style={{ fontSize: 46, fontWeight: 700, letterSpacing: 3 }}>{t.slogan}</div>
            </div>

            {/* MAIN */}
            <div style={{ display: "flex", flex: 1, gap: 30 }}>
                {/* LEFT */}
                <div style={{ display: "flex", flexDirection: "column", width: 340, gap: 18 }}>
                    <div style={{ fontSize: 44, fontWeight: 500, lineHeight: 1.05, letterSpacing: -0.5 }}>
                        {t.productTitle}
                    </div>
                    {t.modelLine ? (
                        <div style={{ fontSize: 20, fontStyle: "italic", color: "#CFE0FF", lineHeight: 1.2 }}>
                            {t.modelLine}
                        </div>
                    ) : null}

                    <DetailColumn img={img.detail1Image} caption={t.detail1Caption || ""} />
                    <DetailColumn img={img.detail2Image} caption={t.detail2Caption || ""} />
                    <DetailColumn img={img.detail3Image} caption={t.detail3Caption || ""} />
                </div>

                {/* RIGHT: producto */}
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flex: 1,
                        padding: 24,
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
                            borderRadius: 30,
                            boxShadow:
                                "0 0 100px 30px rgba(80,190,255,0.75), inset 0 0 60px rgba(80,190,255,0.35)",
                            border: "4px solid rgba(140,220,255,0.75)",
                        }}
                    >
                        <img src={img.productImage} alt="" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
                    </div>
                </div>
            </div>

            {/* BOTTOM: marca + precio */}
            <div
                style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "flex-end",
                    gap: 24,
                    paddingTop: 14,
                }}
            >
                {t.footnote ? (
                    <div style={{ fontSize: 20, color: "#FFFFFF", maxWidth: 420, lineHeight: 1.15 }}>
                        {t.footnote}
                    </div>
                ) : null}

                <div style={{ display: "flex", alignItems: "flex-end", gap: 20 }}>
                    <div
                        style={{
                            fontSize: 110,
                            fontWeight: 900,
                            color: "#FFCB05",
                            letterSpacing: -3,
                            textShadow: "4px 4px 0 #7A4A00",
                            lineHeight: 1,
                        }}
                    >
                        {t.price}
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                        <div style={{ fontSize: 28, fontWeight: 800, color: "#FFFFFF", letterSpacing: 1.5 }}>
                            {t.priceLabel}
                        </div>
                        <div style={{ fontSize: 20, color: "#CFE0FF" }}>{t.priceSublabel}</div>
                    </div>
                    {img.brandLogo ? (
                        <img src={img.brandLogo} alt="" style={{ width: 160, height: 100, objectFit: "contain", marginLeft: 10 }} />
                    ) : null}
                </div>
            </div>
        </div>
    );
}

export const refriMideaTemplate: TemplateDefinition = {
    id: "refri-midea",
    name: "Refrigerador · azul oscuro (Midea)",
    description: "Producto grande con glow, 3 fotos de detalle a la izquierda y precio destacado en amarillo.",
    width: 1080,
    height: 1350,
    backgroundAsset: "refri-midea-bg.jpg",
    fields: [
        { key: "slogan", type: "text", label: "Frase superior", default: "ELEGANCIA EN TU HOGAR", maxLength: 40, required: true },
        { key: "productTitle", type: "text", label: "Título del producto", default: "REFRIGERADOR MIDEA 19 PIES", maxLength: 40, required: true },
        { key: "modelLine", type: "text", label: "Línea de modelo/pago", default: "ABONO BIMESTRAL $1291 · MODELO MDRF700FGM46", maxLength: 60 },
        { key: "footnote", type: "text", label: "Nota al pie (opcional)", default: "DISTRIBUYE Y MANTIENE LA TEMPERATURA EN TODOS LOS COMPARTIMENTOS", maxLength: 80 },
        { key: "productImage", type: "image", label: "Foto principal del producto", required: true, removeBackground: false },
        { key: "detail1Image", type: "image", label: "Detalle 1", removeBackground: false },
        { key: "detail1Caption", type: "text", label: "Pie de foto 1", default: "Exclusiva parrilla deslizable con compartimentos.", maxLength: 60 },
        { key: "detail2Image", type: "image", label: "Detalle 2", removeBackground: false },
        { key: "detail2Caption", type: "text", label: "Pie de foto 2", default: "Certificación de Ahorro Energético.", maxLength: 60 },
        { key: "detail3Image", type: "image", label: "Detalle 3", removeBackground: false },
        { key: "detail3Caption", type: "text", label: "Pie de foto 3", default: "Anaquel con capacidad ideal para tus alimentos.", maxLength: 60 },
        { key: "price", type: "text", label: "Precio grande (amarillo)", default: "$1291", maxLength: 15, required: true },
        { key: "priceLabel", type: "text", label: "Etiqueta del precio", default: "ABONO BIMESTRAL", maxLength: 30 },
        { key: "priceSublabel", type: "text", label: "Sublabel", default: "(24 pagos)", maxLength: 20 },
        { key: "brandLogo", type: "image", label: "Logo de la marca (opcional)", removeBackground: false },
    ],
    render,
};