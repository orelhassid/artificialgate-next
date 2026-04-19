import type { OutputInstructionCatalog, TemplateOutputSettings } from "@/types";

export function defaultOutputSettings(imageEnabled: boolean): TemplateOutputSettings {
  return {
    text: { length: "standard", tone: "professional", emojis: "none", structure: "prose" },
    image: { enabled: imageEnabled, style: "auto", colors: "dynamic", size: "1k" },
  };
}

function isLength(v: unknown): v is TemplateOutputSettings["text"]["length"] {
  return v === "concise" || v === "standard" || v === "detailed";
}
function isTone(v: unknown): v is TemplateOutputSettings["text"]["tone"] {
  return v === "professional" || v === "friendly" || v === "neutral" || v === "formal_legal";
}
function isEmojis(v: unknown): v is TemplateOutputSettings["text"]["emojis"] {
  return v === "none" || v === "few" || v === "many";
}
function isStructure(v: unknown): v is TemplateOutputSettings["text"]["structure"] {
  return v === "prose" || v === "bullets";
}
function isStyle(v: unknown): v is TemplateOutputSettings["image"]["style"] {
  return v === "photorealistic" || v === "illustration" || v === "3d" || v === "flat" || v === "auto";
}
function isColors(v: unknown): v is TemplateOutputSettings["image"]["colors"] {
  return v === "brand" || v === "dynamic";
}
function isSize(v: unknown): v is TemplateOutputSettings["image"]["size"] {
  return v === "1k" || v === "2k" || v === "4k";
}

export function mergeOutputSettingsFromTemplate(
  raw: Partial<TemplateOutputSettings> | null | undefined,
  generateImageDefault?: boolean,
): TemplateOutputSettings {
  const base = defaultOutputSettings(!!generateImageDefault);
  if (!raw || typeof raw !== "object") return base;
  const t = raw.text;
  const im = raw.image;
  return {
    text: {
      length: t && isLength(t.length) ? t.length : base.text.length,
      tone: t && isTone(t.tone) ? t.tone : base.text.tone,
      emojis: t && isEmojis(t.emojis) ? t.emojis : base.text.emojis,
      structure: t && isStructure(t.structure) ? t.structure : base.text.structure,
    },
    image: {
      enabled: im && typeof im.enabled === "boolean" ? im.enabled : base.image.enabled,
      style: im && isStyle(im.style) ? im.style : base.image.style,
      colors: im && isColors(im.colors) ? im.colors : base.image.colors,
      size: im && isSize(im.size) ? im.size : base.image.size,
    },
  };
}

const LENGTH_LINES: Record<TemplateOutputSettings["text"]["length"], string> = {
  concise: "Keep the written output concise and to the point.",
  standard: "Use a balanced level of detail appropriate to the task.",
  detailed: "Provide comprehensive, in-depth output with thorough explanations.",
};

const TONE_LINES: Record<TemplateOutputSettings["text"]["tone"], string> = {
  professional: "Use a formal, business-appropriate tone.",
  friendly: "Use a warm, approachable, conversational tone.",
  neutral: "Use a neutral, objective, matter-of-fact tone.",
  formal_legal: "Use precise, formal language suitable for legal or compliance contexts.",
};

const EMOJI_LINES: Record<TemplateOutputSettings["text"]["emojis"], string> = {
  none: "Do not use emojis.",
  few: "Use emojis sparingly (at most a few) and only where they add clarity.",
  many: "You may use emojis freely where they improve readability or engagement.",
};

const STRUCTURE_LINES: Record<TemplateOutputSettings["text"]["structure"], string> = {
  prose: "Prefer coherent paragraphs unless a list is clearly better.",
  bullets: "Present key points using clear bullet lists where appropriate.",
};

const STYLE_LINES: Record<TemplateOutputSettings["image"]["style"], string> = {
  auto: "Choose a visual style that best fits the subject.",
  photorealistic: "Photorealistic, high-quality lighting and detail.",
  illustration: "Clean illustration or vector-style artwork.",
  "3d": "3D render or isometric-style visual.",
  flat: "Flat design or modern minimalist graphic style.",
};

const COLOR_LINES: Record<TemplateOutputSettings["image"]["colors"], string> = {
  brand: "Align colors with a professional, cohesive brand palette.",
  dynamic: "Colors may be vivid and varied based on the topic and prompt context.",
};

const SIZE_LINES: Record<TemplateOutputSettings["image"]["size"], string> = {
  "1k": "Use standard image resolution.",
  "2k": "Prefer higher resolution for sharper visual detail.",
  "4k": "Use the highest available resolution when fine detail is critical.",
};

function lineFromCatalog(
  rows: { id: string; prompt: string }[] | undefined,
  id: string,
  fallback: string,
): string {
  const row = rows?.find((r) => r.id === id);
  const p = row?.prompt?.trim();
  return p !== undefined && p !== "" ? p : fallback;
}

export interface OutputInstructionContext {
  outputLanguage: "he" | "en";
  hadEmptyVariables?: boolean;
  templateContext?: { title?: string; description?: string; category?: string };
}

const LANGUAGE_LINES: Record<OutputInstructionContext["outputLanguage"], string> = {
  he: "Write the main deliverable text in Hebrew unless the user task explicitly requires another language.",
  en: "Write the main deliverable text in English unless the user task explicitly requires another language.",
};

export function buildOutputInstructionSuffix(
  s: TemplateOutputSettings,
  ctx?: OutputInstructionContext,
  catalog?: OutputInstructionCatalog | null,
): string {
  const language = ctx?.outputLanguage ?? "en";
  const lines: string[] = [
    "--- ArtificialGate output contract ---",
    "Deliver the final, ready-to-use content for the task above.",
    "Do not return a worksheet, outline-only scaffold, or bracket-style placeholders.",
    LANGUAGE_LINES[language],
  ];

  if (ctx?.hadEmptyVariables) {
    lines.push("Some user inputs were not provided; infer one reasonable assumption where needed.");
  }

  if (ctx?.templateContext) {
    const { title, description, category } = ctx.templateContext;
    const bits: string[] = [];
    if (title?.trim()) bits.push(`Template title: ${title.trim()}`);
    if (category?.trim()) bits.push(`Category: ${category.trim()}`);
    if (description?.trim()) bits.push(`Template intent: ${description.trim()}`);
    if (bits.length > 0) lines.push(`Context: ${bits.join(" | ")}`);
  }

  lines.push(
    "--- Output preferences ---",
    lineFromCatalog(catalog?.text?.length, s.text.length, LENGTH_LINES[s.text.length]),
    lineFromCatalog(catalog?.text?.tone, s.text.tone, TONE_LINES[s.text.tone]),
    lineFromCatalog(catalog?.text?.emojis, s.text.emojis, EMOJI_LINES[s.text.emojis]),
    lineFromCatalog(catalog?.text?.structure, s.text.structure, STRUCTURE_LINES[s.text.structure]),
  );

  if (s.image.enabled) {
    lines.push(
      "Image: generate exactly one image that visually supports the written topic.",
      `Visual style: ${lineFromCatalog(catalog?.image?.style, s.image.style, STYLE_LINES[s.image.style])}`,
      `Color approach: ${lineFromCatalog(catalog?.image?.colors, s.image.colors, COLOR_LINES[s.image.colors])}`,
    );
  } else {
    lines.push("Do not produce images unless the task explicitly requires a visual.");
  }

  return "\n\n" + lines.join("\n");
}
