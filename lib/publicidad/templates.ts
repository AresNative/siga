export const templates = {
  oferta: {
    name: "Oferta",
    bg: "#FFD400",
    fg: "#14213D",
    inset: 0,
    textBg: "#FFD400",
    textFg: "#14213D",
    badge: "OFERTA" as string | null,
  },
  nuevo: {
    name: "Novedad",
    bg: "#2B4BF2",
    fg: "#FFFFFF",
    inset: 0,
    textBg: "#2B4BF2",
    textFg: "#FFFFFF",
    badge: "NUEVO" as string | null,
  },
  marco: {
    name: "Con marco",
    bg: "#FFFFFF",
    fg: "#14213D",
    inset: 48,
    textBg: "#FFFFFF",
    textFg: "#14213D",
    badge: null as string | null,
  },
} as const;

export type TemplateId = keyof typeof templates;
