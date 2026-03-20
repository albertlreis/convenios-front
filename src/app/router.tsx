import { createBrowserRouter } from "react-router-dom";
import { GuestOnly, RequireAuth, RequirePasswordChange } from "@/components/auth/AuthGuards";
import { AppLayout } from "@/components/layout/AppLayout";
import { PortalShell } from "@/components/layout/PortalShell";
import { ForcePasswordChangePage } from "@/pages/Auth/ForcePasswordChangePage";
import { LoginPage } from "@/pages/Auth/LoginPage";
import { DashboardPage } from "@/pages/Dashboard/DashboardPage";
import { ConveniosListPage } from "@/pages/Convenios/ConveniosListPage";
import { ConvenioDetailPage } from "@/pages/Convenios/ConvenioDetailPage";
import { ConvenioCreatePage } from "@/pages/Convenios/ConvenioCreatePage";
import { ConvenioEditPage } from "@/pages/Convenios/ConvenioEditPage";
import { MunicipiosListPage } from "@/pages/Municipios/MunicipiosListPage";
import { MunicipioDetailPage } from "@/pages/Municipios/MunicipioDetailPage";
import { OrgaosListPage } from "@/pages/Orgaos/OrgaosListPage";
import { PartidosListPage } from "@/pages/Partidos/PartidosListPage";
import { PrefeitosListPage } from "@/pages/Prefeitos/PrefeitosListPage";
import { PrefeitoDetailPage } from "@/pages/Prefeitos/PrefeitoDetailPage";
import { MandatosListPage } from "@/pages/Mandatos/MandatosListPage";
import { ParcelasListPage } from "@/pages/Parcelas/ParcelasListPage";
import { ImportacoesConveniosPage } from "@/pages/Importacoes/ImportacoesConveniosPage";
import { ImportacoesPlanoInternoPage } from "@/pages/Importacoes/ImportacoesPlanoInternoPage";
import { DemografiaPage } from "@/pages/Demografia/DemografiaPage";
import { EleitoralPage } from "@/pages/Eleitoral/EleitoralPage";
import { GestaoMunicipalPage } from "@/pages/GestaoMunicipal/GestaoMunicipalPage";
import { PortalConveniosPage } from "@/pages/Portal/PortalConveniosPage";
import { UsersListPage } from "@/pages/Users/UsersListPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: (
      <GuestOnly>
        <LoginPage />
      </GuestOnly>
    )
  },
  {
    path: "/trocar-senha",
    element: (
      <RequirePasswordChange>
        <ForcePasswordChangePage />
      </RequirePasswordChange>
    )
  },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "convenios", element: <ConveniosListPage /> },
      { path: "convenios/novo", element: <ConvenioCreatePage /> },
      { path: "convenios/:id", element: <ConvenioDetailPage /> },
      { path: "convenios/:id/editar", element: <ConvenioEditPage /> },
      { path: "parcelas", element: <ParcelasListPage /> },
      { path: "gestao-municipal", element: <GestaoMunicipalPage /> },
      { path: "municipios", element: <MunicipiosListPage /> },
      { path: "municipios/:id", element: <MunicipioDetailPage /> },
      { path: "orgaos", element: <OrgaosListPage /> },
      { path: "usuarios", element: <UsersListPage /> },
      { path: "partidos", element: <PartidosListPage /> },
      { path: "prefeitos", element: <PrefeitosListPage /> },
      { path: "prefeitos/:id", element: <PrefeitoDetailPage /> },
      { path: "mandatos", element: <MandatosListPage /> },
      { path: "demografia", element: <DemografiaPage /> },
      { path: "eleitoral", element: <EleitoralPage /> },
      { path: "importacoes/convenios", element: <ImportacoesConveniosPage /> },
      { path: "importacoes/plano-interno", element: <ImportacoesPlanoInternoPage /> }
    ]
  },
  {
    path: "/portal",
    element: <PortalShell />,
    children: [{ path: "convenios", element: <PortalConveniosPage /> }]
  }
]);
