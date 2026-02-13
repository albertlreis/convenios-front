import { useParams } from "react-router-dom";
import { useConvenio, useUpdateConvenio } from "@/api/hooks/convenios";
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

  const convenio = useConvenio(convenioId);
  const updateConvenio = useUpdateConvenio();
  const municipios = useMunicipios({ per_page: 200 });
  const orgaos = useOrgaos({ per_page: 200 });

  if (!convenio.data) {
    return <p className="text-sm text-muted-foreground">Carregando convenio...</p>;
  }

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Editar convenio</CardTitle>
        </CardHeader>

        <ConvenioForm
          initialValue={convenio.data}
          municipios={municipios.data?.items ?? []}
          orgaos={orgaos.data?.items ?? []}
          loading={updateConvenio.isPending}
          onSubmit={async (payload) => {
            await updateConvenio.mutateAsync({ id: convenioId, payload });
            publishToast({ title: "Convenio atualizado", variant: "success" });
            navigate(`/convenios/${convenioId}`);
          }}
        />
      </Card>
    </section>
  );
}
