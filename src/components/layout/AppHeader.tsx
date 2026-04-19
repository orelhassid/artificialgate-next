"use client";

import { Menu, X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AppHeaderProps {
  mobileNavOpen: boolean;
  onMobileNavToggle: () => void;
}

export function AppHeader({ mobileNavOpen, onMobileNavToggle }: AppHeaderProps) {
  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 dark:border-[#27272A] dark:bg-[#18181A]">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <Sparkles size={14} className="text-white" />
        </div>
        <span className="font-bold text-sm text-slate-900 dark:text-white">ArtificialGate</span>
      </div>
      <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={onMobileNavToggle}>
        {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
      </Button>
    </header>
  );
}
