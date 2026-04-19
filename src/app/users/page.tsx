"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Search, Loader2, Users, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/context/AppContext";
import { listAdminUsers } from "@/lib/api";
import type { UserProfile } from "@/types";

export default function UsersAdminPage() {
  const { t, isAdmin } = useAppContext();
  const { data: session } = useSession();
  const router = useRouter();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!session) { router.push("/auth/signin"); return; }
    if (!isAdmin) { router.push("/workspace"); return; }
    loadUsers();
  }, [session, isAdmin]);

  const loadUsers = async (s = "") => {
    setLoading(true);
    try {
      const { users: u, total: tot } = await listAdminUsers({ s, per_page: 50 });
      setUsers(u); setTotal(tot);
    } finally { setLoading(false); }
  };

  const handleSearch = (e: React.FormEvent) => { e.preventDefault(); loadUsers(search); };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex shrink-0 items-center border-b border-slate-200 bg-white px-4 py-3 dark:border-[#27272A] dark:bg-[#18181A]">
        <h1 className="text-base font-bold text-slate-900 dark:text-white">{t("users.title")}</h1>
        <span className="ms-2 rounded-full bg-slate-100 dark:bg-[#27272A] px-2 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-400">{total}</span>
      </div>
      <div className="shrink-0 border-b border-slate-200 bg-white px-4 py-2.5 dark:border-[#27272A] dark:bg-[#18181A]">
        <form onSubmit={handleSearch} className="flex gap-2 max-w-sm">
          <div className="relative flex-1">
            <Search size={14} className="absolute start-2.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input type="search" placeholder={t("users.search")} className="h-8 w-full rounded-lg border border-slate-200 dark:border-[#27272A] bg-white dark:bg-[#18181A] ps-8 pe-3 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 dark:text-white placeholder:text-slate-400" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Button type="submit" size="sm" variant="outline" className="h-8 text-xs px-3">Search</Button>
        </form>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="flex justify-center py-16"><Loader2 size={24} className="animate-spin text-blue-500" /></div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-16 text-center">
            <Users size={32} className="text-slate-300 dark:text-slate-600" />
            <p className="text-sm text-slate-500">{t("users.empty")}</p>
          </div>
        ) : (
          <div className="mx-auto max-w-5xl rounded-xl border border-slate-200 dark:border-[#27272A] overflow-hidden bg-white dark:bg-[#18181A]">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-[#27272A] bg-slate-50/80 dark:bg-[#27272A]/40">
                  <th className="px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("users.col_email")}</th>
                  <th className="hidden md:table-cell px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("users.col_name")}</th>
                  <th className="px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("users.col_role")}</th>
                  <th className="hidden md:table-cell px-4 py-3 text-start font-semibold text-slate-700 dark:text-slate-300">{t("users.col_admin")}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-slate-100 dark:border-[#27272A] last:border-0 hover:bg-slate-50/50 dark:hover:bg-[#27272A]/20 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-white truncate max-w-[200px]">{u.email}</td>
                    <td className="hidden md:table-cell px-4 py-3 text-slate-600 dark:text-slate-400">{u.displayName || "—"}</td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400 text-xs">{u.role || "user"}</td>
                    <td className="hidden md:table-cell px-4 py-3">{u.isAdmin && <ShieldCheck size={14} className="text-blue-500" />}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
