import { useParams } from "react-router-dom";
import { useConvenioDetail, useUpdateConvenio } from "@/api/hooks/convenios";
import { useMunicipios } from "@/api/hooks/municipios";
import { useOrgaos } from "@/api/hooks/orgaos";
import { ConvenioForm } from "@/pages/Convenios/components/ConvenioForm";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useSafeNavigate } from "@/hooks/useSafeNavigate";
import { publishToast } from "@/app/toastBus";

export function ConvenioEditPage() {
  const params = useParams();
  const convenioId = Number(params.id);
  const navigate = useSafeNavigate();

  const convenio = useConvenioDetail(convenioId, { parcelas_per_page: 200 });
  const updateConvenio = useUpdateConvenio();
  const municipios = useMunicipios({ per_page: 200 });
  const orgaos = useOrgaos({ per_page: 200 });

  if (!convenio.data?.convenio) {
    return <p className="text-sm text-muted-foreground">Carregando convênio...</p>;
  }

  const initialValue = {
    ...convenio.data.convenio,
    parcelas: convenio.data.parcelas.results
  };

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Editar convênio</CardTitle>
        </CardHeader>

        <ConvenioForm
          initialValue={initialValue}
          municipios={municipios.data?.items ?? []}
          orgaos={orgaos.data?.items ?? []}
          loading={updateConvenio.isPending}
          onSubmit={async (payload) => {
            await updateConvenio.mutateAsync({ id: convenioId, payload });
            publishToast({ title: "Convênio atualizado", variant: "success" });
            navigate(`/convenios/${convenioId}`);
          }}
        />
      </Card>
    </section>
  );
}
