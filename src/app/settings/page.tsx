"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Sun, Moon, Loader2, User, Palette, Key, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAppContext } from "@/context/AppContext";
import { updateProfile } from "@/lib/api";
import { cn } from "@/lib/utils";

type Section = "profile" | "appearance" | "api" | "admin";

export default function SettingsPage() {
  const { t, settings, setSettings, userProfile, setUserProfile, isRtl } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();
  const [section, setSection] = useState<Section>("profile");
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  if (!session) { router.push("/auth/signin"); return null; }

  const navItem = (active: boolean) =>
    cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-start",
      active ? "bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400" : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#27272A]/50");

  const handleProfileSave = async () => {
    if (!userProfile) return;
    setSaving(true);
    setFeedback(null);
    try {
      const { profile } = await updateProfile(userProfile);
      setUserProfile(profile);
      setFeedback({ type: "ok", text: "Saved!" });
    } catch { setFeedback({ type: "err", text: t("err.save") }); }
    finally { setSaving(false); }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("set.title")}</h1>
      </div>
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Sidebar nav */}
        <div className="hidden md:flex w-56 shrink-0 flex-col border-e border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-2 space-y-0.5">
          <button className={navItem(section === "profile")} onClick={() => setSection("profile")}><User size={16} /> {t("set.profile")}</button>
          <button className={navItem(section === "appearance")} onClick={() => setSection("appearance")}><Palette size={16} /> {t("set.appearance")}</button>
          <button className={navItem(section === "api")} onClick={() => setSection("api")}><Key size={16} /> {t("set.api")}</button>
        </div>
        {/* Mobile tabs */}
        <div className="flex md:hidden border-b border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] px-3 gap-1 shrink-0">
          {(["profile", "appearance", "api"] as Section[]).map((s) => (
            <button key={s} type="button" onClick={() => setSection(s)} className={cn("px-3 py-2.5 text-xs font-medium border-b-2 transition-colors", section === s ? "border-blue-500 text-blue-600 dark:text-blue-400" : "border-transparent text-slate-500 dark:text-slate-400")}>
              {t(`set.${s}`)}
            </button>
          ))}
        </div>
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          <div className="max-w-xl space-y-6">
            {section === "profile" && userProfile && (
              <div className="space-y-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t("set.profile")}</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="fname">{t("set.fname")}</Label>
                    <input id="fname" className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={userProfile.firstName ?? ""} onChange={(e) => setUserProfile({ ...userProfile, firstName: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="lname">{t("set.lname")}</Label>
                    <input id="lname" className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#0E0E11] px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white" value={userProfile.lastName ?? ""} onChange={(e) => setUserProfile({ ...userProfile, lastName: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="email">{t("set.email")}</Label>
                  <input id="email" type="email" disabled className="w-full h-9 rounded-lg border border-slate-200 dark:border-[#27272A] bg-slate-50 dark:bg-[#27272A] px-3 text-sm text-slate-500 dark:text-slate-400" value={userProfile.email ?? ""} />
                </div>
                <div className="pt-2 space-y-2">
                  <Button type="button" size="sm" onClick={handleProfileSave} disabled={saving} className="gap-1.5">
                    {saving && <Loader2 size={13} className="animate-spin" />} {t("set.save_btn")}
                  </Button>
                  {feedback && <p className={feedback.type === "ok" ? "text-xs text-emerald-600 dark:text-emerald-400" : "text-xs text-red-600 dark:text-red-400"}>{feedback.text}</p>}
                </div>
              </div>
            )}

            {section === "appearance" && (
              <div className="space-y-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t("set.theme")}</h2>
                <div className="grid grid-cols-2 gap-3">
                  {(["light", "dark"] as const).map((theme) => (
                    <div key={theme} onClick={() => setSettings({ theme })} className={cn("cursor-pointer rounded-xl border-2 p-3 flex flex-col items-center gap-2 transition-all", settings.theme === theme ? "border-blue-500 bg-blue-50 dark:bg-blue-950/30" : "border-slate-200 dark:border-[#27272A] hover:border-blue-300")}>
                      <div className={cn("h-16 w-full rounded-lg flex items-center justify-center", theme === "light" ? "bg-slate-100" : "bg-[#0E0E11]")}>
                        {theme === "light" ? <Sun size={24} className="text-amber-500" /> : <Moon size={24} className="text-blue-400" />}
                      </div>
                      <span className="text-sm font-medium text-slate-900 dark:text-white">{t(`set.${theme}`)}</span>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-[#27272A]">
                  <div>
                    <Label className="text-sm">{t("set.anim")}</Label>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t("set.anim_desc")}</p>
                  </div>
                  <button onClick={() => setSettings({ animationsEnabled: !settings.animationsEnabled })} className={cn("relative inline-flex h-6 w-11 items-center rounded-full transition-colors", settings.animationsEnabled ? "bg-blue-600" : "bg-slate-200 dark:bg-[#27272A]")}>
                    <span className={cn("inline-block h-4 w-4 transform rounded-full bg-white transition-transform", settings.animationsEnabled ? "translate-x-6" : "translate-x-1")} />
                  </button>
                </div>
              </div>
            )}

            {section === "api" && (
              <div className="space-y-4 rounded-xl border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] p-4 md:p-6">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{t("set.api")}</h2>
                <div className="flex items-start gap-3 p-4 rounded-lg bg-slate-50 dark:bg-[#0E0E11] border border-slate-200 dark:border-[#27272A]">
                  <ShieldCheck size={18} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
                  <p className="text-sm text-slate-600 dark:text-slate-400">AI generation is handled server-side using a secure API key. No personal API key configuration is needed.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
