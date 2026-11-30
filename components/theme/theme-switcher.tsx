"use client";
import { useState } from "react";
import { ACCENT_PRESETS } from "@/lib/design-tokens";
import { isHex } from "@/lib/theme";
import { useThemePrefs } from "@/lib/theme-store";

const MODES = [
    { id: "light", label: "Claro" },
    { id: "dark", label: "Oscuro" },
    { id: "system", label: "Sistema" },
] as const;

export function ThemeSwitcher() {
    const { prefs, setMode, setAccent, setCustom } = useThemePrefs();
    const [hex, setHex] = useState("#0EA5E9");
    const valid = isHex(hex);

    return (
        <section className="w-full max-w-sm space-y-6 rounded-lg border border-border bg-card p-5 shadow-sm">
            <div>
                <h3 className="mb-2 text-sm font-semibold text-titles">Modo</h3>
                <div role="radiogroup" aria-label="Modo de color" className="grid grid-cols-3 gap-1 rounded-md bg-input p-1">
                    {MODES.map((m) => (
                        <button
                            key={m.id}
                            role="radio"
                            aria-checked={prefs.mode === m.id}
                            onClick={() => setMode(m.id)}
                            className={`rounded-sm px-3 py-2 text-sm transition-colors duration-200 ${prefs.mode === m.id ? "bg-card text-text shadow-sm" : "text-muted hover:text-text"
                                }`}
                        >
                            {m.label}
                        </button>
                    ))}
                </div>
            </div>

            <div>
                <h3 className="mb-2 text-sm font-semibold text-titles">Color de acento</h3>
                <div className="flex flex-wrap gap-3">
                    {ACCENT_PRESETS.map((a) => (
                        <button
                            key={a.id}
                            aria-label={a.label}
                            aria-pressed={prefs.accent === a.id}
                            title={a.label}
                            onClick={() => setAccent(a.id)}
                            style={{ backgroundColor: a.swatch }}
                            className="size-9 rounded-full border border-border outline-offset-2 transition-transform duration-200 hover:-translate-y-px aria-pressed:outline-2 aria-pressed:outline-accent-fg"
                        />
                    ))}
                </div>
            </div>

            <div>
                <label htmlFor="custom-accent" className="mb-2 block text-sm font-semibold text-titles">
                    Color personalizado
                </label>
                <div className="flex items-center gap-2">
                    <input
                        type="color"
                        aria-label="Selector de color"
                        value={valid ? (hex.startsWith("#") ? hex : `#${hex}`) : "#0EA5E9"}
                        onChange={(e) => setHex(e.target.value)}
                        className="h-12 w-12 cursor-pointer rounded-md border border-border bg-input p-1"
                    />
                    <input
                        id="custom-accent"
                        value={hex}
                        onChange={(e) => setHex(e.target.value)}
                        placeholder="#0EA5E9"
                        aria-invalid={!valid}
                        className="h-12 flex-1 rounded-md bg-input px-3 text-sm text-text outline-none focus:ring-2 focus:ring-accent aria-invalid:ring-2 aria-invalid:ring-danger"
                    />
                    <button
                        disabled={!valid}
                        onClick={() => setCustom(hex)}
                        className="h-12 rounded-md bg-accent px-4 text-sm font-medium text-accent-contrast transition-all duration-200 hover:-translate-y-px hover:shadow-md disabled:opacity-40"
                    >
                        Aplicar
                    </button>
                </div>
                <p className="mt-2 text-xs text-muted">
                    El texto sobre el botón y el contraste en modo oscuro se ajustan solos.
                </p>
            </div>
        </section>
    );
}