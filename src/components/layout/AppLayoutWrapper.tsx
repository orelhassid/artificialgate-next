"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { AppHeader } from "@/components/layout/AppHeader";
import { AppProvider } from "@/context/AppContext";

export function AppLayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isAuthPage = pathname?.startsWith("/auth") ?? false;
  if (isAuthPage) return <>{children}</>;

  const currentPath = pathname ?? "/";

  return (
    <AppProvider>
      <div className="flex h-screen overflow-hidden bg-slate-50/50 dark:bg-[#0E0E11]/50">
        {/* Desktop Sidebar */}
        <div className="hidden lg:flex lg:flex-col shrink-0">
          <AppSidebar
            collapsed={sidebarCollapsed}
            onCollapsedChange={(c) => {
              setSidebarCollapsed(c);
              try { localStorage.setItem("ag-sidebar-collapsed", JSON.stringify(c)); } catch {}
            }}
            pathname={currentPath}
          />
        </div>

        {/* Mobile overlay */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNavOpen(false)} />
            <div className="absolute left-0 top-0 h-full w-64 bg-white dark:bg-[#18181A] shadow-xl">
              <AppSidebar collapsed={false} onCollapsedChange={() => {}} pathname={currentPath} mobile onClose={() => setMobileNavOpen(false)} />
            </div>
          </div>
        )}

        <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden shrink-0">
            <AppHeader mobileNavOpen={mobileNavOpen} onMobileNavToggle={() => setMobileNavOpen(!mobileNavOpen)} />
          </div>

          <main className="flex-1 min-h-0 overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </AppProvider>
  );
}
