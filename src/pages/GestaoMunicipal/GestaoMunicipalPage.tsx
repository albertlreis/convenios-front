import { useSearchParams } from "react-router-dom";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MunicipiosListPage } from "@/pages/Municipios/MunicipiosListPage";
import { PrefeitosListPage } from "@/pages/Prefeitos/PrefeitosListPage";
import { MandatosListPage } from "@/pages/Mandatos/MandatosListPage";
import { DemografiaPage } from "@/pages/Demografia/DemografiaPage";
import { EleitoralPage } from "@/pages/Eleitoral/EleitoralPage";

const TAB_VALUES = ["municipios", "prefeitos", "mandatos", "demografia", "eleitoral"] as const;
type GestaoTab = (typeof TAB_VALUES)[number];

function isGestaoTab(value: string | null): value is GestaoTab {
  return TAB_VALUES.includes((value || "") as GestaoTab);
}

export function GestaoMunicipalPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentTab: GestaoTab = isGestaoTab(searchParams.get("tab")) ? (searchParams.get("tab") as GestaoTab) : "municipios";

  function setTab(nextTab: string) {
    if (!isGestaoTab(nextTab)) return;
    const nextParams = new URLSearchParams(searchParams);
    nextParams.set("tab", nextTab);
    setSearchParams(nextParams, { replace: true });
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Gestao Municipal Unificada</CardTitle>
          <p className="text-sm text-muted-foreground">Municipios, prefeitos, mandatos, demografia e dados eleitorais em um unico fluxo.</p>
        </CardHeader>
      </Card>

      <Tabs value={currentTab} onValueChange={setTab}>
        <TabsList className="w-full justify-start overflow-auto">
          <TabsTrigger value="municipios">Municipios</TabsTrigger>
          <TabsTrigger value="prefeitos">Prefeitos</TabsTrigger>
          <TabsTrigger value="mandatos">Mandatos</TabsTrigger>
          <TabsTrigger value="demografia">Demografia</TabsTrigger>
          <TabsTrigger value="eleitoral">Eleitoral</TabsTrigger>
        </TabsList>

        <TabsContent value="municipios">
          <MunicipiosListPage />
        </TabsContent>
        <TabsContent value="prefeitos">
          <PrefeitosListPage />
        </TabsContent>
        <TabsContent value="mandatos">
          <MandatosListPage />
        </TabsContent>
        <TabsContent value="demografia">
          <DemografiaPage />
        </TabsContent>
        <TabsContent value="eleitoral">
          <EleitoralPage />
        </TabsContent>
      </Tabs>
    </section>
  );
}
