"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  Sparkles, Loader2, Copy, Check, RefreshCw, ChevronDown, ChevronUp,
  Image as ImageIcon, Search, Zap,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { listTemplates, listCategories, generateStream } from "@/lib/api";
import { substituteTemplateVariables } from "@/lib/templateVariables";
import { mergeOutputSettingsFromTemplate } from "@/lib/outputSettings";
import { getTemplateIconComponent } from "@/lib/templateIcons";
import type { PromptTemplate, TemplateCategory, TemplateOutputSettings } from "@/types";

export default function WorkspacePage() {
  const { t, isRtl } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();

  const [templates, setTemplates] = useState<PromptTemplate[]>([]);
  const [categories, setCategories] = useState<TemplateCategory[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<PromptTemplate | null>(null);
  const [variableValues, setVariableValues] = useState<Record<string, string>>({});
  const [output, setOutput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [outputSettings, setOutputSettings] = useState<TemplateOutputSettings | null>(null);
  const [useGrounding, setUseGrounding] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    Promise.all([listTemplates(), listCategories()])
      .then(([{ templates: t }, { categories: c }]) => {
        setTemplates(t);
        setCategories(c);
        if (t.length > 0) selectTemplate(t[0]);
      })
      .catch(console.error);
  }, [session]);

  const selectTemplate = (tmpl: PromptTemplate) => {
    setSelectedTemplate(tmpl);
    setVariableValues({});
    setOutput("");
    setOutputSettings(mergeOutputSettingsFromTemplate(tmpl.outputSettings, tmpl.generateImageDefault));
    setShowGallery(false);
  };

  const handleGenerate = useCallback(async () => {
    if (!selectedTemplate || generating) return;
    setGenerating(true);
    setOutput("");
    setError(null);

    const { prompt, hadEmptyVariables } = substituteTemplateVariables(
      selectedTemplate.basePrompt,
      selectedTemplate.variables ?? [],
      variableValues,
    );

    abortRef.current = new AbortController();

    await generateStream(
      {
        prompt,
        templateId: selectedTemplate.id,
        templateTitle: selectedTemplate.title,
        useGrounding,
        outputSettings: outputSettings ?? undefined,
      },
      (token) => setOutput((prev) => prev + token),
      () => setGenerating(false),
      (err) => { setError(err.message); setGenerating(false); },
      undefined,
      undefined,
      abortRef.current.signal,
    );
  }, [selectedTemplate, variableValues, outputSettings, useGrounding, generating]);

  const handleStop = () => { abortRef.current?.abort(); setGenerating(false); };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!session) return null;

  const Icon = selectedTemplate ? getTemplateIconComponent(selectedTemplate.iconKey) : Sparkles;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
            <Icon size={16} />
          </div>
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400">{t("ws.active_template")}</p>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
              {selectedTemplate?.title ?? t("ws.no_templates")}
            </h2>
          </div>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => setShowGallery(!showGallery)} className="shrink-0 gap-1.5">
          {t("ws.change")}
        </Button>
      </div>

      {/* Template Gallery Dropdown */}
      {showGallery && (
        <div className="shrink-0 border-b border-slate-200 bg-white dark:border-[#27272A] dark:bg-[#18181A] max-h-64 overflow-y-auto">
          <div className="p-2 grid grid-cols-1 sm:grid-cols-2 gap-1">
            {templates.length === 0 ? (
              <p className="p-4 text-sm text-slate-500">{t("ws.no_templates")}</p>
            ) : (
              templates.map((tmpl) => {
                const TIcon = getTemplateIconComponent(tmpl.iconKey);
                return (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => selectTemplate(tmpl)}
                    className={`flex items-center gap-2 rounded-lg px-3 py-2 text-start text-sm transition-colors ${
                      selectedTemplate?.id === tmpl.id
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                        : "hover:bg-slate-50 text-slate-700 dark:text-slate-300 dark:hover:bg-[#27272A]"
                    }`}
                  >
                    <TIcon size={15} className="shrink-0" />
                    <span className="truncate font-medium">{tmpl.title}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Main layout: Form + Output */}
      <div className="flex flex-1 min-h-0 flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-[#27272A]">
        {/* Left: Form */}
        <div className="w-full lg:w-[400px] shrink-0 overflow-y-auto bg-white dark:bg-[#18181A] p-4 space-y-4">
          {!selectedTemplate ? (
            <div className="flex flex-col items-center justify-center py-16 text-center gap-3">
              <Sparkles size={32} className="text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">{t("ws.hint_select")}</p>
            </div>
          ) : (
            <>
              {/* Variables */}
              {selectedTemplate.variables && selectedTemplate.variables.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t("ws.fill_vars")}</p>
                  {selectedTemplate.variables.map((v) => (
                    <div key={v.id} className="space-y-1.5">
                      <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{v.label}</label>
                      {v.type === "textarea" ? (
                        <textarea
                          className="w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 py-2 text-sm resize-none min-h-[80px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={v.placeholder}
                          value={variableValues[v.id] ?? ""}
                          onChange={(e) => setVariableValues((prev) => ({ ...prev, [v.id]: e.target.value }))}
                        />
                      ) : v.type === "select" ? (
                        <select
                          className="w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={variableValues[v.id] ?? ""}
                          onChange={(e) => setVariableValues((prev) => ({ ...prev, [v.id]: e.target.value }))}
                        >
                          <option value="">{v.placeholder}</option>
                          {(v.options ?? []).map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          className="w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder={v.placeholder}
                          value={variableValues[v.id] ?? ""}
                          onChange={(e) => setVariableValues((prev) => ({ ...prev, [v.id]: e.target.value }))}
                        />
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400 italic">{t("ws.no_vars")}</p>
              )}

              {/* Advanced options */}
              <div>
                <button
                  type="button"
                  className="flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                >
                  {showAdvanced ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {t("ws.advanced_options")}
                </button>
                {showAdvanced && (
                  <div className="mt-2 space-y-2 ps-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        className="rounded"
                        checked={useGrounding}
                        onChange={(e) => setUseGrounding(e.target.checked)}
                      />
                      <Search size={14} className="text-slate-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">{t("ws.use_grounding")}</span>
                    </label>
                  </div>
                )}
              </div>

              {/* Generate button */}
              <Button
                type="button"
                className="w-full gap-2 h-11"
                onClick={generating ? handleStop : handleGenerate}
                disabled={!selectedTemplate}
              >
                {generating ? (
                  <><Loader2 size={16} className="animate-spin" /> {t("ws.stop")}</>
                ) : (
                  <><Zap size={16} /> {t("ws.generate")}</>
                )}
              </Button>

              {error && (
                <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
              )}
            </>
          )}
        </div>

        {/* Right: Output */}
        <div className="flex-1 min-h-0 overflow-y-auto bg-slate-50/50 dark:bg-[#0E0E11]/50 p-4">
          {output ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{t("ws.ai_output")}</p>
                <div className="flex items-center gap-1">
                  <Button type="button" variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={handleCopy}>
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? t("ws.copied_output") : t("ws.copy_output")}
                  </Button>
                  <Button type="button" variant="ghost" size="sm" className="h-7 gap-1.5 text-xs" onClick={handleGenerate} disabled={generating}>
                    <RefreshCw size={13} className={generating ? "animate-spin" : ""} />
                    {t("ws.regen")}
                  </Button>
                </div>
              </div>
              <div className="prose prose-sm dark:prose-invert max-w-none rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4" dir="auto">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown>
              </div>
              {generating && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 size={12} className="animate-spin" />
                  {t("ws.thinking")}
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-500/20 flex items-center justify-center">
                <Sparkles size={20} className="text-blue-500" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t("ws.ai_output")}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{t("ws.hint_select")}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
