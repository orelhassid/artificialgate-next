"use client";

import { useState, useEffect, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Plus, Trash2, Save, Loader2, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAppContext } from "@/context/AppContext";
import { createTemplate, updateTemplate, getTemplate, listCategories } from "@/lib/api";
import { getTemplateIconComponent } from "@/lib/templateIcons";
import type { PromptTemplate, TemplateCategory, PromptVariable } from "@/types";
import { v4 as uuidv4 } from "uuid";

const ICON_OPTIONS = ["Sparkles", "FileText", "Briefcase", "Mail", "Megaphone", "PenTool", "Terminal", "Zap", "MessageSquare", "LayoutTemplate"];

function emptyTemplate(): Partial<PromptTemplate> {
  return { title: "", description: "", basePrompt: "", variables: [], iconKey: "Sparkles", visibility: "private", isPublic: false };
}

export default function BuilderPage() {
  return <Suspense><BuilderPageInner /></Suspense>;
}

function BuilderPageInner() {
  const { t, addToast } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();
  const params = useSearchParams();
  const editId = params?.get("id") ?? null;

  const [template, setTemplate] = useState<Partial<PromptTemplate>>(emptyTemplate());
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(!!editId);

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    listCategories().then(({ categories: c }) => setCategories(c)).catch(console.error);
    if (editId) {
      getTemplate(editId)
        .then(({ template: t }) => setTemplate(t))
        .catch(() => addToast(t("err.load"), "error"))
        .finally(() => setLoading(false));
    }
  }, [session, editId]);

  const handleSave = async () => {
    if (!template.title?.trim() || !template.basePrompt?.trim()) {
      addToast("Title and base prompt are required", "error"); return;
    }
    setSaving(true);
    try {
      if (editId) {
        await updateTemplate(editId, template as PromptTemplate);
      } else {
        await createTemplate(template as PromptTemplate);
      }
      addToast("Template saved!", "success");
      router.push("/templates");
    } catch { addToast(t("err.save"), "error"); }
    finally { setSaving(false); }
  };

  const addVariable = () => {
    const v: PromptVariable = { id: uuidv4(), label: "", placeholder: "", type: "text" };
    setTemplate((prev) => ({ ...prev, variables: [...(prev.variables ?? []), v] }));
  };

  const updateVariable = (idx: number, patch: Partial<PromptVariable>) => {
    setTemplate((prev) => {
      const vars = [...(prev.variables ?? [])];
      vars[idx] = { ...vars[idx], ...patch };
      return { ...prev, variables: vars };
    });
  };

  const removeVariable = (idx: number) => {
    setTemplate((prev) => ({ ...prev, variables: (prev.variables ?? []).filter((_, i) => i !== idx) }));
  };

  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 size={24} className="animate-spin text-blue-500" /></div>;

  const Icon = getTemplateIconComponent(template.iconKey);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <div className="flex items-center gap-2">
          <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => router.back()}><ArrowLeft size={16} /></Button>
          <h1 className="text-base font-bold text-slate-900 dark:text-white">{editId ? t("tmpl.edit") : t("bld.new_template")}</h1>
        </div>
        <Button size="sm" className="gap-1.5 h-8" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />} {saving ? t("bld.saving") : t("bld.save")}
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        <div className="mx-auto max-w-3xl space-y-4">
          {/* Basic info */}
          <div className="rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6 space-y-4">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">Basic Info</h2>
            <div className="space-y-1.5">
              <Label htmlFor="title">{t("bld.title")} *</Label>
              <input id="title" className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={template.title ?? ""} onChange={(e) => setTemplate((p) => ({ ...p, title: e.target.value }))} placeholder="My template" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="desc">{t("bld.description")}</Label>
              <input id="desc" className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={template.description ?? ""} onChange={(e) => setTemplate((p) => ({ ...p, description: e.target.value }))} placeholder="What does this template do?" />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>{t("bld.category")}</Label>
                <select className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={template.categoryId ?? ""} onChange={(e) => { const cat = categories.find((c) => c.id === e.target.value); setTemplate((p) => ({ ...p, categoryId: e.target.value, category: cat?.name ?? "" })); }}>
                  <option value="">— No category —</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>{t("bld.visibility")}</Label>
                <select className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={template.visibility ?? "private"} onChange={(e) => setTemplate((p) => ({ ...p, visibility: e.target.value as "public" | "private", isPublic: e.target.value === "public" }))}>
                  <option value="private">{t("bld.private")}</option>
                  <option value="public">{t("bld.public")}</option>
                </select>
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{t("bld.icon")}</Label>
              <div className="flex flex-wrap gap-1.5">
                {ICON_OPTIONS.map((key) => {
                  const Ic = getTemplateIconComponent(key);
                  return (
                    <button key={key} type="button" onClick={() => setTemplate((p) => ({ ...p, iconKey: key }))} className={`h-8 w-8 rounded-lg flex items-center justify-center border transition-all ${template.iconKey === key ? "border-blue-500 bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400" : "border-slate-200 dark:border-[#27272A] hover:border-blue-300 text-slate-500 dark:text-slate-400"}`}>
                      <Ic size={14} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Base prompt */}
          <div className="rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">{t("bld.base_prompt")} *</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Use {"{{variable_id}}"} placeholders for dynamic fields.</p>
            <textarea
              className="w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 py-2 text-sm min-h-[180px] resize-y focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white font-mono"
              value={template.basePrompt ?? ""}
              onChange={(e) => setTemplate((p) => ({ ...p, basePrompt: e.target.value }))}
              placeholder="Write a {{tone}} blog post about {{topic}}..."
              dir="auto"
            />
          </div>

          {/* Variables */}
          <div className="rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wide">{t("bld.variables")}</h2>
              <Button type="button" variant="outline" size="sm" className="gap-1.5 h-7 text-xs" onClick={addVariable}><Plus size={12} /> {t("bld.add_variable")}</Button>
            </div>
            {(template.variables ?? []).length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-slate-500 italic">No variables yet. Add one to create dynamic fields in your prompt.</p>
            ) : (
              <div className="space-y-3">
                {(template.variables ?? []).map((v, i) => (
                  <div key={v.id} className="rounded-lg border border-slate-200 dark:border-[#27272A] p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">{'{{' + (v.id || `var_${i}`) + '}}'}</p>
                      <Button type="button" variant="ghost" size="sm" className="h-6 w-6 p-0 text-slate-400 hover:text-red-500" onClick={() => removeVariable(i)}><Trash2 size={12} /></Button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input className="h-8 rounded-md border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="Label (e.g. Topic)" value={v.label} onChange={(e) => updateVariable(i, { label: e.target.value })} />
                      <input className="h-8 rounded-md border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="Placeholder hint" value={v.placeholder} onChange={(e) => updateVariable(i, { placeholder: e.target.value })} />
                    </div>
                    <div>
                      <select className="h-8 rounded-md border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={v.type} onChange={(e) => updateVariable(i, { type: e.target.value as PromptVariable["type"] })}>
                        <option value="text">Text input</option>
                        <option value="textarea">Textarea</option>
                        <option value="select">Dropdown select</option>
                      </select>
                    </div>
                    {v.type === "select" && (
                      <div>
                        <input className="w-full h-8 rounded-md border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" placeholder="Options: comma-separated (e.g. Formal,Friendly,Casual)" value={(v.options ?? []).join(",")} onChange={(e) => updateVariable(i, { options: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
