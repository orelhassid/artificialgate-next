import type { TemplateCategory } from "@/types";

export function getCategoryDisplayName(
  cat: Pick<TemplateCategory, "name" | "nameEn">,
  language: "he" | "en",
): string {
  if (language === "en") {
    const en = cat.nameEn?.trim();
    if (en) return en;
  }
  return cat.name;
}
