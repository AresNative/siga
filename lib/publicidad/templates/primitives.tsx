import type { FeatureItem } from "./types";
import { Icon } from "./icons";

export function PriceBlock({
    amount, label, sublabel, color = "#FFFFFF", bg,
    amountSize = 96, labelSize = 26, sublabelSize = 20, align = "flex-start",
}: {
    amount: string;
    label?: string;
    sublabel?: string;
    color?: string;
    bg?: string;
    amountSize?: number;
    labelSize?: number;
    sublabelSize?: number;
    align?: "flex-start" | "center";
}) {
    return (
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: align,
                gap: 6,
                ...(bg ? { background: bg, borderRadius: 24, padding: "18px 26px" } : {}),
            }}
        >
            <div style={{ fontSize: amountSize, fontWeight: 900, color, lineHeight: 1, letterSpacing: -2 }}>
                {amount}
            </div>
            {label ? (
                <div style={{ fontSize: labelSize, fontWeight: 800, color, letterSpacing: 1 }}>
                    {label}
                </div>
            ) : null}
            {sublabel ? (
                <div style={{ fontSize: sublabelSize, color, opacity: 0.85 }}>{sublabel}</div>
            ) : null}
        </div>
    );
}

export function FeatureColumn({
    item, iconColor = "#FFFFFF", iconBg = "#0A3A8C",
    titleColor = "#FFFFFF", descColor = "#B8C7E6",
    size = 96,
}: {
    item: FeatureItem;
    iconColor?: string;
    iconBg?: string;
    titleColor?: string;
    descColor?: string;
    size?: number;
}) {
    return (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: size,
                    height: size,
                    borderRadius: 999,
                    background: iconBg,
                    border: `5px solid ${iconColor}`,
                }}
            >
                <Icon name={item.icon} size={Math.round(size * 0.55)} color={iconColor} strokeWidth={2.4} />
            </div>
            <div
                style={{
                    fontSize: 22,
                    fontWeight: 800,
                    color: titleColor,
                    textAlign: "center",
                    textTransform: "uppercase",
                    lineHeight: 1.15,
                    maxWidth: 320,
                }}
            >
                {item.title}
            </div>
            {item.description ? (
                <div style={{ fontSize: 16, color: descColor, textAlign: "center", lineHeight: 1.3, maxWidth: 320 }}>
                    {item.description}
                </div>
            ) : null}
        </div>
    );
}

export function FeatureRow({
    item, iconColor, iconBg, titleColor, descColor, iconSize = 56,
}: {
    item: FeatureItem;
    iconColor: string;
    iconBg: string;
    titleColor: string;
    descColor: string;
    iconSize?: number;
}) {
    return (
        <div style={{ display: "flex", alignItems: "flex-start", gap: 16, marginBottom: 18 }}>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: iconSize + 24,
                    height: iconSize + 24,
                    borderRadius: 999,
                    background: iconBg,
                    flexShrink: 0,
                }}
            >
                <Icon name={item.icon} size={iconSize} color={iconColor} strokeWidth={2.2} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: titleColor, lineHeight: 1.15 }}>
                    {item.title}
                </div>
                <div style={{ fontSize: 14, color: descColor, lineHeight: 1.3 }}>
                    {item.description}
                </div>
            </div>
        </div>
    );
}