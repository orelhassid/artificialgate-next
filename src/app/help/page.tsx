"use client";

import { useAppContext } from "@/context/AppContext";
import { BookOpen, Sparkles, LayoutTemplate, History, Settings, FolderTree } from "lucide-react";

export default function HelpPage() {
  const { t } = useAppContext();

  const sections = [
    { icon: Sparkles, title: "Workspace", desc: "Build and run prompts with your selected template. Fill in variables, choose output settings, and generate AI content." },
    { icon: LayoutTemplate, title: "Templates", desc: "Create and manage your personal prompt templates with custom variables, output settings, and categories." },
    { icon: History, title: "History", desc: "Browse all your previous AI generation runs. Filter by type, search by prompt, and view full output." },
    { icon: FolderTree, title: "Categories", desc: "Organize templates into categories for easier navigation and discovery." },
    { icon: Settings, title: "Settings", desc: "Customize your profile, appearance (light/dark mode), and other preferences." },
  ];

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("help.title")}</h1>
      </div>
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <BookOpen size={18} className="text-white" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">ArtificialGate</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">AI Prompt Builder — How it works</p>
            </div>
          </div>
          {sections.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="flex items-start gap-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4">
              <div className="h-9 w-9 shrink-0 rounded-lg bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Icon size={16} />
              </div>
              <div>
                <p className="font-semibold text-sm text-slate-900 dark:text-white">{title}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
          <div className="rounded-xl border border-blue-200 dark:border-blue-800/40 bg-blue-50 dark:bg-blue-950/20 p-4">
            <p className="text-sm text-blue-700 dark:text-blue-400 font-medium">Quick start</p>
            <ol className="mt-2 space-y-1.5 text-sm text-blue-600 dark:text-blue-400 list-decimal list-inside">
              <li>Go to <strong>Gallery</strong> to explore public templates</li>
              <li>Click a template to open it in <strong>Workspace</strong></li>
              <li>Fill in the variables and click <strong>Generate</strong></li>
              <li>Copy or review your AI output</li>
              <li>Find past runs in <strong>History</strong></li>
            </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
