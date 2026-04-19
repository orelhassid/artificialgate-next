"use client";

import { useSession, signOut } from "next-auth/react";
import { User, LogOut, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface UserAccountMenuProps {
  collapsed?: boolean;
}

export function UserAccountMenu({ collapsed = false }: UserAccountMenuProps) {
  const { data: session } = useSession();

  if (!session?.user) {
    return (
      <Link href="/api/auth/signin" className="flex w-full items-center justify-center rounded-md border border-slate-200 dark:border-[#27272A] px-3 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#27272A]">
        Sign In
      </Link>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${collapsed ? "justify-center" : "justify-between"}`}>
      <div className={!collapsed ? "flex-1 min-w-0" : "hidden"}>
        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
          {session.user.name || session.user.email}
        </p>
        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {session.user.email}
        </p>
      </div>
      <div className="flex gap-1">
        <Link href="/settings" title="Settings" className="flex h-8 w-8 items-center justify-center rounded-md p-0 text-slate-500 hover:bg-slate-100 dark:hover:bg-[#27272A]">
          <Settings className="h-4 w-4" />
        </Link>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => signOut()}
          className="h-8 w-8 p-0"
          title="Sign Out"
        >
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
