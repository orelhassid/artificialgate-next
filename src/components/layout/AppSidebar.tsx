"use client";

import Link from "next/link";
import {
  ChevronLeft,
  Sparkles,
  LayoutTemplate,
  History,
  Settings,
  BookOpen,
  Users,
  FolderTree,
  Library,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession, signOut } from "next-auth/react";
import { useAppContext } from "@/context/AppContext";
import { cn } from "@/lib/utils";

interface AppSidebarProps {
  collapsed: boolean;
  onCollapsedChange: (collapsed: boolean) => void;
  pathname: string;
  mobile?: boolean;
  onClose?: () => void;
}

export function AppSidebar({ collapsed, onCollapsedChange, pathname, mobile = false, onClose }: AppSidebarProps) {
  const { t, isAdmin } = useAppContext();
  const { data: session } = useSession();

  const navItems = [
    { href: "/workspace", icon: Sparkles, labelKey: "nav.workspace" },
    { href: "/gallery", icon: Library, labelKey: "nav.gallery" },
    { href: "/templates", icon: LayoutTemplate, labelKey: "nav.templates" },
    { href: "/history", icon: History, labelKey: "nav.history" },
    { href: "/categories", icon: FolderTree, labelKey: "nav.categories" },
    ...(isAdmin ? [{ href: "/users", icon: Users, labelKey: "nav.users" }] : []),
    ...(isAdmin ? [{ href: "/output-instructions", icon: SlidersHorizontal, labelKey: "nav.output_instructions" }] : []),
    { href: "/settings", icon: Settings, labelKey: "nav.settings" },
    { href: "/help", icon: BookOpen, labelKey: "nav.help" },
  ];

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  const show = mobile || !collapsed;

  return (
    <aside
      className={cn(
        "flex h-full flex-col border-e border-slate-200 bg-white dark:border-[#27272A] dark:bg-[#18181A] transition-all duration-200",
        show ? "w-60" : "w-[72px]",
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center justify-between gap-2 border-b border-slate-200 px-3 dark:border-[#27272A]">
        {show && (
          <Link href="/workspace" className="flex items-center gap-2 truncate">
            <div className="h-7 w-7 shrink-0 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
              <Sparkles size={14} className="text-white" />
            </div>
            <span className="font-bold text-sm text-slate-900 dark:text-white truncate">ArtificialGate</span>
          </Link>
        )}
        {!show && (
          <div className="mx-auto h-7 w-7 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
        )}
        {mobile && onClose ? (
          <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0" onClick={onClose}>
            <X size={16} />
          </Button>
        ) : !mobile ? (
          <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0 shrink-0" onClick={() => onCollapsedChange(!collapsed)}>
            <ChevronLeft className={cn("h-4 w-4 transition-transform", collapsed && "rotate-180")} />
          </Button>
        ) : null}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-2 px-2 space-y-0.5">
        {navItems.map(({ href, icon: Icon, labelKey }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                show ? "" : "justify-center",
                active
                  ? "bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-400"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#27272A]/60",
              )}
              title={!show ? t(labelKey) : undefined}
              onClick={mobile ? onClose : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {show && <span className="truncate">{t(labelKey)}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="border-t border-slate-200 dark:border-[#27272A] p-2">
        {session?.user ? (
          <div className={cn("flex items-center gap-2 rounded-lg px-2 py-2", show ? "" : "justify-center")}>
            <div className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xs font-bold overflow-hidden">
              {session.user.image ? (
                <img src={session.user.image} alt="" className="h-full w-full object-cover" />
              ) : (
                <>{session.user.name?.charAt(0).toUpperCase()}</>
              )}
            </div>
            {show && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-900 dark:text-white truncate">{session.user.name}</p>
                <button
                  onClick={() => signOut({ callbackUrl: "/auth/signin" })}
                  className="text-[10px] text-slate-500 hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400"
                >
                  {t("user.logout")}
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            href="/auth/signin"
            className={cn("flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-[#27272A]/60", !show && "justify-center")}
          >
            {show ? t("user.logout") : "→"}
          </Link>
        )}
      </div>
    </aside>
  );
}
