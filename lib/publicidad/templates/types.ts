export type FieldType = "text" | "textarea" | "image" | "features" | "icon";

export type TextField = {
  key: string;
  type: "text" | "textarea";
  label: string;
  default?: string;
  maxLength?: number;
  placeholder?: string;
  required?: boolean;
};

export type ImageField = {
  removeBackground: boolean;
  key: string;
  type: "image";
  label: string;
  help?: string;
  required?: boolean;
  maxBytes?: number;
};

export type IconField = {
  key: string;
  type: "icon";
  label: string;
  default?: string;
};

export type FeaturesField = {
  key: string;
  type: "features";
  label: string;
  min: number;
  max: number;
  itemLabel?: string;
};

export type TemplateField = TextField | ImageField | IconField | FeaturesField;

export type FeatureItem = { icon: string; title: string; description: string };

export type TemplateData = {
  /** data URLs ya resueltas por key de campo */
  images: Record<string, string>;
  /** valores de texto por key */
  texts: Record<string, string>;
  /** ítems de features (si la plantilla define un campo tipo "features") */
  features: FeatureItem[];
  /** assets estáticos opcionales servidos desde /public/publicidad/bg/... */
  assetBase: string;
};

export type TemplateDefinition = {
  id: string;
  name: string;
  description: string;
  width: number;
  height: number;
  backgroundAsset?: string; // ej. "asi-electro.jpg" → /public/publicidad/bg/asi-electro.jpg
  fields: TemplateField[];
  render: (data: TemplateData) => React.ReactElement;
};
