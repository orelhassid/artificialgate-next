"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Play, Search, Loader2, LayoutTemplate } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { listTemplates, deleteTemplate, listCategories } from "@/lib/api";
import { getTemplateIconComponent } from "@/lib/templateIcons";
import type { PromptTemplate, TemplateCategory } from "@/types";

export default function TemplatesPage() {
  const { t } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();
  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    Promise.all([listTemplates(), listCategories()])
      .then(([{ templates: tmpl }, { categories: cats }]) => { setTemplates(tmpl); setCategories(cats); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this template?")) return;
    setDeletingId(id);
    try { await deleteTemplate(id); setTemplates((p) => p.filter((t) => t.id !== id)); }
    finally { setDeletingId(null); }
  };

  const filtered = templates.filter((tmpl) =>
    !search.trim() || tmpl.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("tmpl.title")}</h1>
        <Button size="sm" className="gap-1.5 h-8 text-xs" onClick={() => router.push("/builder")}>
          <Plus size={14} /> {t("tmpl.create")}
        </Button>
      </div>
      <div className="flex shrink-0 items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-[#27272A] dark:bg-[#18181A]">
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input type="search" placeholder={t("tmpl.search")} className="h-8 w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] ps-8 pe-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-3 py-16 text-center">
            <LayoutTemplate size={40} className="text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500 dark:text-slate-400">{t("tmpl.empty")}</p>
            <Button size="sm" onClick={() => router.push("/builder")} className="gap-1.5"><Plus size={14} /> {t("tmpl.create")}</Button>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 dark:border-[#27272A] overflow-hidden bg-white dark:bg-[#18181A]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#27272A] bg-slate-50/80 dark:bg-[#27272A]/40">
                  <th className="px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("tmpl.col_name")}</th>
                  <th className="hidden md:table-cell px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("tmpl.col_cat")}</th>
                  <th className="px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("tmpl.col_actions")}</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tmpl) => {
                  const Icon = getTemplateIconComponent(tmpl.iconKey);
                  const cat = categories.find((c) => c.id === tmpl.categoryId);
                  return (
                    <tr key={tmpl.id} className="border-b border-slate-100 dark:border-[#27272A] last:border-0 hover:bg-slate-50/50 dark:hover:bg-[#27272A]/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-7 w-7 shrink-0 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center"><Icon size={14} /></div>
                          <div>
                            <p className="font-medium text-slate-900 dark:text-white">{tmpl.title}</p>
                            {tmpl.description && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{tmpl.description}</p>}
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{cat?.name ?? tmpl.category ?? "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => router.push(`/workspace?template=${tmpl.id}`)} title={t("tmpl.run")}><Play size={13} /></Button>
                          <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => router.push(`/builder?id=${tmpl.id}`)} title={t("tmpl.edit")}><Pencil size={13} /></Button>
                          <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 dark:hover:text-red-400" onClick={() => handleDelete(tmpl.id)} disabled={deletingId === tmpl.id} title={t("tmpl.delete")}>{deletingId === tmpl.id ? <Loader2 size={13} className="animate-spin" /> : <Trash2 size={13} />}</Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
