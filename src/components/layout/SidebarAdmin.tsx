import type { LucideIcon } from "lucide-react";
import { Building2, LayoutDashboard, MapPinned, UploadCloud, Users2 } from "lucide-react";
import { NavLink } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useBackendStatus } from "@/contexts/BackendStatusContext";
import { cn } from "@/utils/cn";

const links = [
  { to: "/", label: "Dashboard", end: true, group: "main", icon: LayoutDashboard },
  { to: "/gestao-municipal", label: "Municípios", group: "main", icon: MapPinned },
  { to: "/orgaos", label: "Órgãos", group: "main", icon: Building2 },
  { to: "/usuarios", label: "Usuários", group: "main", icon: Users2 },
  { to: "/importacoes/convenios", label: "Importar Convênios", group: "secondary", icon: UploadCloud }
];

function SidebarLink({
  item,
  backendStatus,
  onNavigate,
  collapsed = false
}: {
  item: { to: string; label: string; end?: boolean; icon: LucideIcon };
  backendStatus: "unknown" | "up" | "down";
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const Icon = item.icon;

  return (
    <NavLink
      end={item.end}
      to={item.to}
      onClick={(event) => {
        if (backendStatus === "down") {
          event.preventDefault();
          publishToast({
            title: "Navegação bloqueada",
            description: "Back-end indisponível. Tente novamente quando o servidor voltar.",
            variant: "error"
          });
          return;
        }

        onNavigate?.();
      }}
      className={({ isActive }) =>
        cn(
          "group flex items-center gap-3 rounded-md border px-3 py-3 text-sm font-medium transition-colors",
          collapsed && "justify-center px-2",
          isActive
            ? "border-white/10 bg-white text-sidebar-accent"
            : "border-transparent text-white/82 hover:border-white/10 hover:bg-white/10 hover:text-white"
        )
      }
      title={collapsed ? item.label : undefined}
    >
      {({ isActive }) => (
        <>
          <span
            className={cn(
              "inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors",
              isActive ? "bg-primary/10 text-primary" : "bg-white/10 text-white/70"
            )}
          >
            <Icon className="h-4 w-4" />
          </span>
          {!collapsed ? <span className="leading-tight">{item.label}</span> : null}
        </>
      )}
    </NavLink>
  );
}

export function SidebarAdmin({
  onNavigate,
  collapsed = false
}: {
  onNavigate?: () => void;
  collapsed?: boolean;
}) {
  const { backendStatus } = useBackendStatus();
  const mainLinks = links.filter((item) => item.group === "main");
  const secondaryLinks = links.filter((item) => item.group === "secondary");

  return (
    <aside className="relative flex h-full flex-col overflow-hidden rounded-xl border border-sidebar-border bg-[linear-gradient(180deg,rgb(var(--sidebar))_0%,rgb(var(--sidebar-accent))_100%)] text-sidebar-foreground shadow-sidebar">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.12),transparent_34%)]" />
      <div className={cn("relative flex h-full flex-col", collapsed ? "p-3" : "p-4")}>
        <div className={cn("rounded-lg border border-white/10 bg-white/10 backdrop-blur", collapsed ? "p-3" : "p-4")}>
          <div className={cn("flex gap-3", collapsed ? "items-center justify-center" : "items-start")}>
            <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-white text-sidebar text-sm font-bold uppercase tracking-[0.2em]">
              SC
            </div>
            {!collapsed ? (
              <div className="min-w-0 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-white/55">SEPLAD</p>
                <h1 className="text-lg font-semibold leading-tight text-white">Convênios</h1>
                <p className="text-sm leading-5 text-white/72">Painel administrativo institucional para gestão e monitoramento.</p>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-6 flex-1 space-y-6 overflow-y-auto">
          <section className="space-y-3">
            {!collapsed ? <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/48">Principal</p> : null}
            <nav className="grid gap-1.5">
              {mainLinks.map((item) => (
                <SidebarLink
                  key={item.to}
                  backendStatus={backendStatus}
                  collapsed={collapsed}
                  item={item}
                  onNavigate={onNavigate}
                />
              ))}
            </nav>
          </section>

          <section className="space-y-3 border-t border-white/10 pt-5">
            {!collapsed ? <p className="px-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/48">Operações</p> : null}
            <nav className="grid gap-1.5">
              {secondaryLinks.map((item) => (
                <SidebarLink
                  key={item.to}
                  backendStatus={backendStatus}
                  collapsed={collapsed}
                  item={item}
                  onNavigate={onNavigate}
                />
              ))}
            </nav>
          </section>
        </div>

      </div>
    </aside>
  );
}
