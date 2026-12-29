import {
    Droplet, Leaf, Wifi, Thermometer, Snowflake, Box, ShieldCheck,
    Zap, Waves, Star, Clock, Truck, Heart, Check, Settings, Sparkles,
    Fan, Wind, Sun,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";

export type IconComponent = ComponentType<SVGProps<SVGSVGElement> & { size?: number | string }>;

export const ICONS: Record<string, IconComponent> = {
    gota: Droplet,
    hoja: Leaf,
    wifi: Wifi,
    termometro: Thermometer,
    hielo: Snowflake,
    cubo: Box,
    escudo: ShieldCheck,
    energia: Zap,
    agua: Waves,
    estrella: Star,
    reloj: Clock,
    camion: Truck,
    corazon: Heart,
    check: Check,
    ajustes: Settings,
    chispas: Sparkles,
    ventilador: Fan,
    viento: Wind,
    sol: Sun,
};

export const ICON_KEYS = Object.keys(ICONS);

export function Icon({ name, size = 64, color = "#0A3A8C", strokeWidth = 2 }: {
    name: string;
    size?: number;
    color?: string;
    strokeWidth?: number;
}) {
    const Cmp = ICONS[name] ?? Check;
    return <Cmp size={size} color={color} strokeWidth={strokeWidth} />;
}