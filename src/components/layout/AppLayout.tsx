import { Outlet } from "react-router-dom";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";

export function AppLayout() {
  return (
    <div className="min-h-screen md:grid md:grid-cols-[256px_1fr]">
      <Sidebar />
      <main className="p-4 md:p-6">
        <Topbar />
        <Outlet />
      </main>
    </div>
  );
}