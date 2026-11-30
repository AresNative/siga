export const ACCENT_PRESETS = [
  { id: "violet", label: "Violeta", swatch: "#6C5CE7" },
  { id: "blue", label: "Azul", swatch: "#2563EB" },
  { id: "emerald", label: "Esmeralda", swatch: "#047857" },
  { id: "rose", label: "Rosa", swatch: "#E11D48" },
  { id: "amber", label: "Ámbar", swatch: "#F59E0B" },
  { id: "graphite", label: "Grafito", swatch: "#111827" },
] as const;

export type PresetId = (typeof ACCENT_PRESETS)[number]["id"];

export const MOTION = {
  ease: [0.16, 1, 0.3, 1] as const,
  micro: 0.2,
  view: 0.4,
  progress: 1,
  stagger: { cards: 0.06, inputs: 0.05 },
};

export const RADII = { sm: 8, md: 12, lg: 16, xl: 24 } as const;
