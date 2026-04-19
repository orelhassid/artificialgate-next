"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Library, Loader2, Sparkles } from "lucide-react";
import { useAppContext } from "@/context/AppContext";
import { getPublicCatalog } from "@/lib/api";
import { getTemplateIconComponent } from "@/lib/templateIcons";
import type { PromptTemplate } from "@/types";

export default function GalleryPage() {
  const { t } = useAppContext();
  const router = useRouter();
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    getPublicCatalog().then(({ templates: t }) => setTemplates(t)).catch(console.error).finally(() => setLoading(false));
  }, []);

  const filtered = templates.filter((t) =>
    !search.trim() || t.title.toLowerCase().includes(search.toLowerCase()) || t.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("gallery.title")}</h1>
      </div>
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-[#27272A] dark:bg-[#18181A]">
        <div className="relative max-w-sm">
          <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input type="search" placeholder={t("gallery.search")} className="h-8 w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] ps-8 pe-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <Library size={40} className="text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500 dark:text-slate-400">{t("gallery.empty")}</p>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filtered.map((tmpl) => {
              const Icon = getTemplateIconComponent(tmpl.iconKey);
              return (
                <button key={tmpl.id} type="button" onClick={() => router.push(`/workspace?template=${tmpl.id}`)} className="text-start rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm transition-all group">
                  <div className="flex items-start gap-3">
                    <div className="h-9 w-9 shrink-0 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:bg-blue-100 dark:group-hover:bg-blue-950/50 transition-colors">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">{tmpl.title}</p>
                      {tmpl.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{tmpl.description}</p>}
                      {tmpl.category && <span className="inline-block mt-2 rounded-full bg-slate-100 dark:bg-[#27272A] px-2 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-400">{tmpl.category}</span>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
