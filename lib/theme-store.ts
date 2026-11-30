"use client";
import { useMemo, useSyncExternalStore } from "react";
import {
  DEFAULT_PREFS,
  THEME_KEY,
  applyTheme,
  customVars,
  isHex,
  normalizeHex,
  type AccentId,
  type ThemeMode,
  type ThemePrefs,
} from "./theme";

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function readRaw(): string {
  try {
    return localStorage.getItem(THEME_KEY) ?? "";
  } catch {
    return "";
  }
}

function parse(raw: string): ThemePrefs {
  try {
    return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFS;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const mq = matchMedia("(prefers-color-scheme: dark)");
  const onSystem = () => {
    const p = parse(readRaw());
    if (p.mode === "system") {
      applyTheme(p);
      cb();
    }
  };
  mq.addEventListener("change", onSystem);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    mq.removeEventListener("change", onSystem);
    window.removeEventListener("storage", cb);
  };
}

/** `onPersist` opcional: aquí engancharás el guardado en profiles.preferences */
let persistHook: ((p: ThemePrefs) => void) | null = null;
export const setThemePersistHook = (fn: typeof persistHook) => {
  persistHook = fn;
};

export function savePrefs(next: ThemePrefs) {
  const full: ThemePrefs =
    next.accent === "custom" && next.customHex && isHex(next.customHex)
      ? {
          ...next,
          customHex: normalizeHex(next.customHex),
          vars: {
            light: customVars(next.customHex, "light"),
            dark: customVars(next.customHex, "dark"),
          },
        }
      : { ...next, vars: undefined };
  try {
    localStorage.setItem(THEME_KEY, JSON.stringify(full));
  } catch {}
  applyTheme(full);
  emit();
  persistHook?.(full);
}

export function useThemePrefs() {
  const raw = useSyncExternalStore(subscribe, readRaw, () => "");
  const prefs = useMemo(() => parse(raw), [raw]);
  return {
    prefs,
    setMode: (mode: ThemeMode) => savePrefs({ ...prefs, mode }),
    setAccent: (accent: Exclude<AccentId, "custom">) =>
      savePrefs({ ...prefs, accent }),
    setCustom: (hex: string) =>
      savePrefs({ ...prefs, accent: "custom", customHex: hex }),
    /** Para aplicar lo guardado en Supabase tras el login */
    hydrate: (p: ThemePrefs) => savePrefs({ ...DEFAULT_PREFS, ...p }),
  };
}
