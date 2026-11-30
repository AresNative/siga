import type { PresetId } from "./design-tokens";

export type ThemeMode = "light" | "dark" | "system";
export type AccentId = PresetId | "custom";

export interface ThemePrefs {
  mode: ThemeMode;
  accent: AccentId;
  customHex?: string;
  /** Variables precalculadas del acento personalizado (claro y oscuro) */
  vars?: { light: Record<string, string>; dark: Record<string, string> };
}

export const THEME_KEY = "siga:theme";
export const DEFAULT_PREFS: ThemePrefs = { mode: "system", accent: "violet" };

const DARK_SURFACE = "#14141B";
const LIGHT_SURFACE = "#FFFFFF";

/* ── Color ───────────────────────────────────────────────────────── */
export const isHex = (v: string) =>
  /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

export function normalizeHex(v: string): string {
  let h = v.trim().replace("#", "");
  if (h.length === 3)
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  return "#" + h.toUpperCase();
}

const clamp = (n: number) => Math.min(255, Math.max(0, Math.round(n)));

function hexToRgb(hex: string): [number, number, number] {
  const n = parseInt(normalizeHex(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const rgbToHex = (r: number, g: number, b: number) =>
  "#" +
  [r, g, b]
    .map((v) => clamp(v).toString(16).padStart(2, "0"))
    .join("")
    .toUpperCase();

export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  return rgbToHex(ar + (br - ar) * t, ag + (bg - ag) * t, ab + (bb - ab) * t);
}

export function luminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Texto (blanco u oscuro) con mejor contraste sobre `bg` */
export const onColor = (bg: string) =>
  contrast(bg, "#FFFFFF") >= contrast(bg, "#111827") ? "#FFFFFF" : "#111827";

/** Acerca `fg` hacia negro/blanco hasta alcanzar el contraste mínimo sobre `bg` */
export function ensureContrast(fg: string, bg: string, min = 4.5): string {
  const target = luminance(bg) > 0.5 ? "#000000" : "#FFFFFF";
  let c = normalizeHex(fg);
  for (let i = 0; i < 20 && contrast(c, bg) < min; i++) c = mix(c, target, 0.1);
  return c;
}

export function customVars(
  hex: string,
  mode: "light" | "dark",
): Record<string, string> {
  const base = normalizeHex(hex);
  const surface = mode === "dark" ? DARK_SURFACE : LIGHT_SURFACE;
  const accent = mode === "dark" ? ensureContrast(base, surface, 3) : base; // botón: 3:1
  const fg = ensureContrast(base, surface, 4.5); // texto: 4.5:1
  return {
    "--accent": accent,
    "--accent-contrast": onColor(accent),
    "--accent-fg": fg,
    "--titles": fg,
    "--auth-from": base,
    "--auth-to": mix(base, "#05050A", 0.8),
  };
}

/* ── Aplicación al DOM ───────────────────────────────────────────── */
const CUSTOM_KEYS = [
  "--accent",
  "--accent-contrast",
  "--accent-fg",
  "--titles",
  "--auth-from",
  "--auth-to",
];

export const systemIsDark = () =>
  typeof matchMedia !== "undefined" &&
  matchMedia("(prefers-color-scheme: dark)").matches;

export function resolveMode(mode: ThemeMode): "light" | "dark" {
  return mode === "system" ? (systemIsDark() ? "dark" : "light") : mode;
}

export function applyTheme(prefs: ThemePrefs) {
  const root = document.documentElement;
  const resolved = resolveMode(prefs.mode);
  root.dataset.theme = resolved;
  root.dataset.accent = prefs.accent;
  CUSTOM_KEYS.forEach((k) => root.style.removeProperty(k));
  if (prefs.accent === "custom" && prefs.vars) {
    Object.entries(prefs.vars[resolved]).forEach(([k, v]) =>
      root.style.setProperty(k, v),
    );
  }
}

/** Script bloqueante para <head>: evita el parpadeo de tema al cargar */
export const THEME_INIT_SCRIPT = `(function(){try{var p=JSON.parse(localStorage.getItem('${THEME_KEY}')||'{}');var m=p.mode||'system';var d=m==='dark'||(m==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;r.dataset.theme=d?'dark':'light';r.dataset.accent=p.accent||'violet';if(p.accent==='custom'&&p.vars){var v=p.vars[d?'dark':'light'];for(var k in v)r.style.setProperty(k,v[k])}}catch(e){}})();`;
