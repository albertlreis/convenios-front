import { NavLink } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { useBackendStatus } from "@/contexts/BackendStatusContext";
import { cn } from "@/utils/cn";

const links = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/convenios", label: "Convenios" },
  { to: "/municipios", label: "Municipios" },
  { to: "/orgaos", label: "Orgaos" },
  { to: "/partidos", label: "Partidos" },
  { to: "/prefeitos", label: "Prefeitos" },
  { to: "/mandatos", label: "Mandatos" },
  { to: "/demografia", label: "Demografia" },
  { to: "/eleitoral", label: "Dados Eleitorais" },
  { to: "/importacoes/convenios", label: "Importacoes" }
];

export function Sidebar() {
  const { backendStatus } = useBackendStatus();

  return (
    <aside className="w-full border-r bg-card/70 p-4 md:w-64">
      <div className="mb-6 rounded-lg bg-primary px-3 py-4 text-primary-foreground shadow-card">
        <h1 className="text-lg font-bold">Gestao de Convenios</h1>
        <p className="text-xs opacity-90">React + Laravel API</p>
      </div>
      <nav className="space-y-1">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            onClick={(event) => {
              if (backendStatus === "down") {
                event.preventDefault();
                publishToast({
                  title: "Navegacao bloqueada",
                  description: "Back-end indisponivel. Tente novamente quando o servidor voltar.",
                  variant: "error"
                });
              }
            }}
            className={({ isActive }) =>
              cn(
                "block rounded-md px-3 py-2 text-sm font-medium transition",
                isActive ? "bg-secondary text-secondary-foreground" : "hover:bg-muted"
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
