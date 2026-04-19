"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Trash2, Search, Loader2, Image as ImageIcon, FileText, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { listHistory, clearHistory } from "@/lib/api";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { HistoryItem } from "@/types";

type TypeFilter = "all" | "text" | "image";

export default function HistoryPage() {
  const { t } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();

  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    setLoading(true);
    listHistory(1, 50)
      .then(({ history: h, total: tot }) => { setHistory(h); setTotal(tot); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session]);

  const handleLoadMore = async () => {
    const nextPage = page + 1;
    setLoading(true);
    try {
      const { history: more } = await listHistory(nextPage, 50);
      setHistory((prev) => [...prev, ...more]);
      setPage(nextPage);
    } finally { setLoading(false); }
  };

  const handleClear = async () => {
    if (!confirm(t("hist.clear") + "?")) return;
    await clearHistory();
    setHistory([]);
    setTotal(0);
    setSelectedId(null);
  };

  const filtered = useMemo(() => {
    let list = history;
    if (typeFilter === "image") list = list.filter((h) => !!h.imageUrl);
    if (typeFilter === "text") list = list.filter((h) => !h.imageUrl);
    const q = search.trim().toLowerCase();
    if (q) list = list.filter((h) => (h.templateTitle ?? "").toLowerCase().includes(q) || (h.prompt ?? "").toLowerCase().includes(q));
    return list;
  }, [history, typeFilter, search]);

  const selected = history.find((h) => h.id === selectedId) ?? null;

  const filterBtn = (active: boolean) =>
    `h-8 rounded-full border px-3 text-xs font-medium transition-colors ${
      active
        ? "border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-500"
        : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-[#27272A] dark:bg-[#18181A] dark:text-slate-400 dark:hover:bg-[#27272A]"
    }`;

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("hist.title")}</h1>
        {history.length > 0 && (
          <Button variant="ghost" size="sm" onClick={handleClear} className="gap-1.5 text-slate-500 hover:text-red-600 dark:hover:text-red-400 h-8 text-xs">
            <Trash2 size={13} /> {t("hist.clear")}
          </Button>
        )}
      </div>

      {/* Toolbar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-[#27272A] dark:bg-[#18181A]">
        <div className="flex gap-1.5">
          {(["all", "text", "image"] as TypeFilter[]).map((f) => (
            <button key={f} type="button" className={filterBtn(typeFilter === f)} onClick={() => setTypeFilter(f)}>
              {t(`hist.filter_${f}`)}
            </button>
          ))}
        </div>
        <div className="relative w-52">
          <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          <input
            type="search"
            placeholder={t("hist.search")}
            className="h-8 w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] ps-8 pe-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Content: List + Detail */}
      <div className="flex flex-1 min-h-0">
        {/* List */}
        <div className="w-full lg:w-80 shrink-0 overflow-y-auto border-e border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A]">
          {loading && history.length === 0 ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 size={20} className="animate-spin text-blue-500" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-16 text-center px-4">
              <Clock size={32} className="text-slate-300 dark:text-slate-600" />
              <p className="text-sm text-slate-500 dark:text-slate-400">{t("hist.empty")}</p>
              <p className="text-xs text-slate-400">{t("hist.empty_desc")}</p>
            </div>
          ) : (
            <>
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id === selectedId ? null : item.id)}
                  className={`w-full border-b border-slate-100 dark:border-[#27272A] px-4 py-3 text-start transition-colors ${
                    item.id === selectedId
                      ? "bg-blue-50 dark:bg-blue-950/30"
                      : "hover:bg-slate-50 dark:hover:bg-[#27272A]/40"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <div className="mt-0.5 shrink-0 text-slate-400">
                      {item.imageUrl ? <ImageIcon size={14} /> : <FileText size={14} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{item.templateTitle || "—"}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{item.prompt}</p>
                      <p className="text-[10px] text-slate-400 mt-1">{new Date(item.timestamp).toLocaleDateString()}</p>
                    </div>
                  </div>
                </button>
              ))}
              {history.length < total && (
                <div className="p-3 border-t border-slate-100 dark:border-[#27272A]">
                  <Button type="button" variant="ghost" size="sm" className="w-full h-8 text-xs" onClick={handleLoadMore} disabled={loading}>
                    {loading ? <Loader2 size={13} className="animate-spin" /> : t("hist.load_more")}
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Detail */}
        <div className="hidden lg:flex flex-1 min-h-0 overflow-y-auto bg-slate-50/50 dark:bg-[#0E0E11]/50 p-4">
          {selected ? (
            <div className="w-full max-w-3xl space-y-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wide mb-1">{t("hist.col_prompt")}</p>
                <div className="rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap" dir="auto">
                  {selected.prompt}
                </div>
              </div>
              {selected.imageUrl && (
                <img src={selected.imageUrl} alt="Generated" className="rounded-xl border border-slate-200 dark:border-[#27272A] max-h-80 object-contain" />
              )}
              {selected.output && (
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wide mb-1">{t("hist.col_output")}</p>
                  <div className="prose prose-sm dark:prose-invert max-w-none rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4" dir="auto">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{selected.output}</ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-1 items-center justify-center text-center">
              <p className="text-sm text-slate-400 dark:text-slate-500">{t("hist.empty")}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

