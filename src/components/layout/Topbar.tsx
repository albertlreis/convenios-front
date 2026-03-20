import { LogOut, PanelLeft, PanelLeftClose, PanelLeftOpen, UserRound } from "lucide-react";
import { useLocation } from "react-router-dom";
import { publishToast } from "@/app/toastBus";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const pageTitles: Record<string, { title: string; description: string; module: string }> = {
  "/": {
    title: "Dashboard",
    description: "Visão consolidada dos principais indicadores, alertas financeiros e recortes operacionais do ambiente.",
    module: "Resumo executivo"
  },
  "/convenios": {
    title: "Convênios",
    description: "Consulta, acompanhamento financeiro, filtros avançados e visão detalhada do ciclo de convênios.",
    module: "Operação"
  },
  "/gestao-municipal": {
    title: "Gestão Municipal",
    description: "Fluxo unificado para municípios, prefeitos, mandatos, demografia e dados eleitorais.",
    module: "Visão integrada"
  },
  "/municipios": {
    title: "Municípios",
    description: "Cadastro, consulta e apoio à navegação entre territórios, vínculos e históricos relacionados.",
    module: "Cadastro"
  },
  "/orgaos": {
    title: "Órgãos",
    description: "Administração dos órgãos vinculados ao processo de convênios e suas referências principais.",
    module: "Cadastro"
  },
  "/usuarios": {
    title: "Usuários",
    description: "Gestão completa de contas administrativas, ativação, restauração e troca obrigatória de senha.",
    module: "Segurança"
  },
  "/partidos": {
    title: "Partidos",
    description: "Visão operacional dos partidos e relacionamentos usados nas rotinas de gestão municipal.",
    module: "Cadastro"
  },
  "/prefeitos": {
    title: "Prefeitos",
    description: "Gerenciamento de registros, mandatos associados e referências institucionais.",
    module: "Cadastro"
  },
  "/mandatos": {
    title: "Mandatos",
    description: "Acompanhamento de mandatos com foco em consistência administrativa e navegação rápida.",
    module: "Cadastro"
  },
  "/demografia": {
    title: "Demografia",
    description: "Indicadores populacionais com filtros e visão analítica por município e região.",
    module: "Análise"
  },
  "/eleitoral": {
    title: "Dados Eleitorais",
    description: "Cruzamento de indicadores eleitorais e leitura detalhada por município.",
    module: "Análise"
  },
  "/importacoes/convenios": {
    title: "Importar Convênios",
    description: "Execução e monitoramento do fluxo de importação de dados para a base de convênios.",
    module: "Operação técnica"
  },
  "/importacoes/plano-interno": {
    title: "Atualizar Plano Interno (PI)",
    description: "Acompanhamento do processamento, pendências e impacto da atualização de plano interno.",
    module: "Operação técnica"
  }
};

export function Topbar({
  onMenuToggle,
  onSidebarToggle,
  sidebarCollapsed = false
}: {
  onMenuToggle?: () => void;
  onSidebarToggle?: () => void;
  sidebarCollapsed?: boolean;
}) {
  const { pathname } = useLocation();
  const { user, logout } = useAuth();
  const key = Object.keys(pageTitles)
    .sort((a, b) => b.length - a.length)
    .find((route) => pathname === route || pathname.startsWith(`${route}/`));
  const page = key ? pageTitles[key] : { title: "Convênios", description: "Operação administrativa e indicadores em tempo real.", module: "Operação" };

  async function handleLogout() {
    try {
      await logout();
    } catch {
      publishToast({
        title: "Sessão encerrada",
        description: "A sessão local foi limpa. Entre novamente para continuar.",
        variant: "success"
      });
    }
  }

  return (
    <header className="border-b border-border bg-background/70 px-4 py-3 md:px-6">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button className="md:hidden" onClick={onMenuToggle} size="icon" type="button" variant="outline">
            <PanelLeft className="h-4 w-4" />
          </Button>
          <Button
            className="hidden md:inline-flex"
            onClick={onSidebarToggle}
            size="icon"
            title={sidebarCollapsed ? "Expandir menu lateral" : "Recolher menu lateral"}
            type="button"
            variant="outline"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </Button>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-foreground">{page.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="hidden min-w-0 items-center gap-3 rounded-md border border-border bg-card px-3 py-2 md:flex">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-primary/15 bg-primary/[0.08] text-primary">
                <UserRound className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
          ) : null}
          <Button onClick={() => void handleLogout()} type="button" variant="outline">
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
