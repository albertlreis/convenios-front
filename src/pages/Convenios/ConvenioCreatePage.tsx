import { useCreateConvenio } from "@/api/hooks/convenios";
import { useMunicipios } from "@/api/hooks/municipios";
import { useOrgaos } from "@/api/hooks/orgaos";
import { ConvenioForm } from "@/pages/Convenios/components/ConvenioForm";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useSafeNavigate } from "@/hooks/useSafeNavigate";
import { publishToast } from "@/app/toastBus";

export function ConvenioCreatePage() {
  const navigate = useSafeNavigate();
  const createConvenio = useCreateConvenio();
  const municipios = useMunicipios({ per_page: 200 });
  const orgaos = useOrgaos({ per_page: 200 });

  return (
    <section className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Novo convênio</CardTitle>
        </CardHeader>

        <ConvenioForm
          municipios={municipios.data?.items ?? []}
          orgaos={orgaos.data?.items ?? []}
          loading={createConvenio.isPending}
          onSubmit={async (payload) => {
            const created = await createConvenio.mutateAsync(payload);
            publishToast({ title: "Convênio criado", variant: "success" });
            navigate(`/convenios/${created.id}`);
          }}
        />
      </Card>
    </section>
  );
}
