import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { BackendOfflineBanner } from "@/components/BackendOfflineBanner";
import { BackendNavigationGuard } from "@/components/BackendNavigationGuard";
import { useBackendStatus } from "@/contexts/BackendStatusContext";

export function AppLayout() {
  const { backendStatus } = useBackendStatus();

  return (
    <div className="min-h-screen md:grid md:grid-cols-[256px_1fr]">
      <BackendNavigationGuard />
      <BackendOfflineBanner />
      <Sidebar />
      <main className={backendStatus === "down" ? "p-4 pt-20 md:p-6 md:pt-20" : "p-4 md:p-6"}>
        <Topbar />
        <Outlet />
      </main>
    </div>
  );
}
