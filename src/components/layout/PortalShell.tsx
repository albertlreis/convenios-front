import { Outlet } from "react-router-dom";

export function PortalShell() {
  return (
    <div className="theme-portal surface-portal min-h-screen text-foreground">
      <header className="border-b border-borderStrong bg-surface shadow-card">
        <div className="flex items-center gap-4 px-4 py-3 md:px-6 xl:px-8">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-md border border-borderStrong bg-muted text-sm font-bold uppercase tracking-[0.2em] text-link">
            SC
          </div>
          <div className="space-y-0.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-muted-foreground">
              Secretaria de Planejamento e Administração
            </p>
            <h1 className="text-base font-semibold text-foreground">Seplad Convênios</h1>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 md:px-6 md:py-6 xl:px-8">
        <Outlet />
      </main>
    </div>
  );
}
