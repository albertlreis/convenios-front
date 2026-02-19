import { useLocation } from "react-router-dom";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/convenios": "Convenios",
  "/gestao-municipal": "Gestao Municipal",
  "/municipios": "Municipios",
  "/orgaos": "Orgaos",
  "/partidos": "Partidos",
  "/prefeitos": "Prefeitos",
  "/mandatos": "Mandatos",
  "/demografia": "Demografia",
  "/eleitoral": "Dados Eleitorais",
  "/importacoes/convenios": "Importar Convenios",
  "/importacoes/plano-interno": "Atualizar Plano Interno (PI)"
};

export function Topbar() {
  const { pathname } = useLocation();
  const key = Object.keys(pageTitles)
    .sort((a, b) => b.length - a.length)
    .find((route) => pathname === route || pathname.startsWith(`${route}/`));

  return (
    <header className="mb-4 rounded-lg border bg-card/80 p-4 shadow-card">
      <h2 className="text-xl font-semibold">{key ? pageTitles[key] : "Convenios"}</h2>
      <p className="text-sm text-muted-foreground">Operacao administrativa e indicadores em tempo real.</p>
    </header>
  );
}
