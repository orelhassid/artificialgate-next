"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Plus, Pencil, Trash2, Loader2, FolderTree } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { listCategories, createCategory, deleteCategory } from "@/lib/api";
import type { TemplateCategory } from "@/types";

export default function CategoriesPage() {
  const { t } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    listCategories().then(({ categories: c }) => setCategories(c)).catch(console.error).finally(() => setLoading(false));
  }, [session]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const { categories: c } = await createCategory(newName.trim());
      setCategories(c);
      setNewName("");
    } finally { setCreating(false); }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t("cat.delete") + "?")) return;
    const others = categories.filter((c) => c.id !== id);
    const replacementId = others[0]?.id ?? "";
    const { categories: c } = await deleteCategory(id, replacementId);
    setCategories(c);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("cat.title")}</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-2xl space-y-4">
          <form onSubmit={handleCreate} className="flex gap-2">
            <input type="text" placeholder={t("cat.create_placeholder")} className="flex-1 h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white" value={newName} onChange={(e) => setNewName(e.target.value)} />
            <Button type="submit" size="sm" disabled={creating || !newName.trim()} className="gap-1.5 h-9">
              {creating ? <Loader2 size={13} className="animate-spin" /> : <Plus size={14} />} {t("cat.create")}
            </Button>
          </form>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin text-blue-500" /></div>
          ) : categories.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-12 text-center">
              <FolderTree size={32} className="text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500">{t("cat.empty")}</p>
            </div>
          ) : (
            <div className="rounded-xl border border-slate-200 dark:border-[#27272A] overflow-hidden bg-white dark:bg-[#18181A]">
              {categories.map((cat, i) => (
                <div key={cat.id} className={`flex items-center justify-between gap-3 px-4 py-3 ${i < categories.length - 1 ? "border-b border-slate-100 dark:border-[#27272A]" : ""}`}>
                  <div>
                    <p className="font-medium text-sm text-slate-900 dark:text-white">{cat.name}</p>
                    {cat.nameEn && <p className="text-xs text-slate-500 dark:text-slate-400">{cat.nameEn}</p>}
                  </div>
                  <div className="flex items-center gap-1">
                    <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => router.push(`/categories/${cat.id}`)}><Pencil size={13} /></Button>
                    <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 text-slate-400 hover:text-red-600 dark:hover:text-red-400" onClick={() => handleDelete(cat.id)}><Trash2 size={13} /></Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
