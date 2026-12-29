import { asiElectroTemplate } from "./asi-electro";
import { refriMideaTemplate } from "./refri-midea";
import { refriSideTemplate } from "./refri-side";
import type { TemplateDefinition } from "./types";

export const TEMPLATES: Record<string, TemplateDefinition> = {
  "asi-electro": asiElectroTemplate,
  "refri-midea": refriMideaTemplate,
  "refri-side": refriSideTemplate,
};

export const TEMPLATE_LIST = Object.values(TEMPLATES);
export const TEMPLATE_IDS = Object.keys(TEMPLATES) as [string, ...string[]];
