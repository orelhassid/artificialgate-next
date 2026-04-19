"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Save, Loader2, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { getOutputInstructionCatalog, updateOutputInstructionCatalog } from "@/lib/api";
import type { OutputInstructionCatalog, OutputInstructionOptionRow } from "@/types";
import { v4 as uuidv4 } from "uuid";

function emptyRow(): OutputInstructionOptionRow {
  return { id: uuidv4(), label_he: "", label_en: "", prompt: "" };
}

function emptyCategory(): OutputInstructionCatalog["text"] {
  return { length: [], tone: [], emojis: [], structure: [] };
}

export default function OutputInstructionsPage() {
  const { isAdmin } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [catalog, setCatalog] = useState<OutputInstructionCatalog>({
    text: emptyCategory(),
    image: { style: [], colors: [], size: [] },
  });

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    if (session && !isAdmin) { router.push("/workspace"); return; }
    getOutputInstructionCatalog()
      .then(({ catalog: data }) => setCatalog(data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [session, isAdmin]);

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      await updateOutputInstructionCatalog(catalog);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  type SectionKey = keyof OutputInstructionCatalog["text"] | keyof OutputInstructionCatalog["image"];

  const addRow = (section: "text" | "image", key: string) => {
    setCatalog((prev) => ({
      ...prev,
      [section]: { ...(prev[section] as any), [key]: [...((prev[section] as any)[key] ?? []), emptyRow()] },
    }));
  };

  const removeRow = (section: "text" | "image", key: string, idx: number) => {
    setCatalog((prev) => ({
      ...prev,
      [section]: {
        ...(prev[section] as any),
        [key]: ((prev[section] as any)[key] as OutputInstructionOptionRow[]).filter((_, i) => i !== idx),
      },
    }));
  };

  const updateRow = (section: "text" | "image", key: string, idx: number, field: keyof OutputInstructionOptionRow, value: string) => {
    setCatalog((prev) => {
      const rows = [...((prev[section] as any)[key] as OutputInstructionOptionRow[])];
      rows[idx] = { ...rows[idx], [field]: value };
      return { ...prev, [section]: { ...(prev[section] as any), [key]: rows } };
    });
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 size={24} className="animate-spin text-blue-500" />
      </div>
    );
  }

  const RowEditor = ({ section, sectionKey, rows }: { section: "text" | "image"; sectionKey: string; rows: OutputInstructionOptionRow[] }) => (
    <div className="rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white capitalize">{sectionKey}</h3>
        <Button type="button" variant="ghost" size="sm" className="h-7 gap-1 text-xs" onClick={() => addRow(section, sectionKey)}>
          <Plus size={12} /> Add
        </Button>
      </div>
      {rows.length === 0 && <p className="text-xs text-slate-400 italic">No options yet.</p>}
      {rows.map((row, idx) => (
        <div key={row.id} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-center">
          <input
            type="text" placeholder="Label (HE)" value={row.label_he}
            className="rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => updateRow(section, sectionKey, idx, "label_he", e.target.value)}
          />
          <input
            type="text" placeholder="Label (EN)" value={row.label_en}
            className="rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => updateRow(section, sectionKey, idx, "label_en", e.target.value)}
          />
          <input
            type="text" placeholder="Prompt suffix" value={row.prompt}
            className="rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
            onChange={(e) => updateRow(section, sectionKey, idx, "prompt", e.target.value)}
          />
          <Button type="button" variant="ghost" size="sm" className="h-7 w-7 p-0 text-slate-400 hover:text-red-500" onClick={() => removeRow(section, sectionKey, idx)}>
            <Trash2 size={13} />
          </Button>
        </div>
      ))}
    </div>
  );

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">Output Instruction Catalog</h1>
        <Button type="button" size="sm" className="gap-1.5 h-8 text-xs" onClick={handleSave} disabled={saving}>
          {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
          Save
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
        {success && <p className="text-sm text-green-600 dark:text-green-400">Saved successfully.</p>}

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">Text Options</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(["length", "tone", "emojis", "structure"] as const).map((key) => (
              <RowEditor key={key} section="text" sectionKey={key} rows={catalog.text[key] ?? []} />
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">Image Options</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(["style", "colors", "size"] as const).map((key) => (
              <RowEditor key={key} section="image" sectionKey={key} rows={catalog.image[key] ?? []} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
