import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { BackendOfflineBanner } from "@/components/BackendOfflineBanner";
import { BackendNavigationGuard } from "@/components/BackendNavigationGuard";
import { SidebarAdmin } from "@/components/layout/SidebarAdmin";
import { Topbar } from "@/components/layout/Topbar";
import { useBackendStatus } from "@/contexts/BackendStatusContext";
import { cn } from "@/utils/cn";

const SIDEBAR_STORAGE_KEY = "seplad-convenios.sidebar-collapsed";

export function AppShellAdmin() {
  const { backendStatus } = useBackendStatus();
  const { pathname } = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    const storedValue = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    setSidebarCollapsed(storedValue === "1");
  }, []);

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarCollapsed ? "1" : "0");
  }, [sidebarCollapsed]);

  return (
    <div className={cn("theme-admin surface-admin min-h-screen text-foreground", backendStatus === "down" && "pt-20 md:pt-24")}>
      <BackendNavigationGuard />
      <BackendOfflineBanner />
      <div className="px-2 py-2 md:px-4 md:py-4">
        <div className="relative flex min-h-[calc(100vh-1rem)] gap-4">
          <button
            aria-label="Fechar menu lateral"
            className={cn(
              "fixed inset-0 z-40 bg-[#16324f]/35 transition-opacity md:hidden",
              sidebarOpen ? "opacity-100" : "pointer-events-none opacity-0"
            )}
            onClick={() => setSidebarOpen(false)}
            type="button"
          />

          <div
            className={cn(
              "fixed inset-y-2 left-2 z-50 transition-[width,transform] md:static md:inset-auto md:shrink-0 md:translate-x-0",
              sidebarCollapsed ? "w-[92px] md:w-[92px]" : "w-[292px] md:w-[292px]",
              sidebarOpen ? "translate-x-0" : "-translate-x-[calc(100%+1rem)]"
            )}
          >
            <div className="h-full md:sticky md:top-4 md:max-h-[calc(100vh-2rem)]">
              <SidebarAdmin
                collapsed={sidebarCollapsed}
                onNavigate={() => setSidebarOpen(false)}
              />
            </div>
          </div>

          <main className="min-w-0 flex-1 rounded-xl border border-border bg-card shadow-soft">
            <div className="flex min-h-[calc(100vh-1rem)] flex-col">
              <Topbar
                onMenuToggle={() => setSidebarOpen(true)}
                onSidebarToggle={() => setSidebarCollapsed((current) => !current)}
                sidebarCollapsed={sidebarCollapsed}
              />
              <div className="min-w-0 flex-1 px-4 py-4 md:px-6 md:py-5 xl:px-7">
                <Outlet />
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
