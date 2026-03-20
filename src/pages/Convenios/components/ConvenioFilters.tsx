import type { ConvenioFilters, Municipio, Orgao, Partido } from "@/api/types";
import { Input } from "@/components/ui/input";
import { SearchableSelect } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

interface Props {
  value: ConvenioFilters;
  municipios: Municipio[];
  orgaos: Orgao[];
  partidos: Partido[];
  onChange: (next: ConvenioFilters) => void;
  onReset: () => void;
}

export function ConvenioFilters({ value, municipios, orgaos, partidos, onChange, onReset }: Props) {
  return (
    <div className="grid gap-3 md:grid-cols-4">
      <div>
        <label className="mb-1 block text-xs font-medium">Municipio</label>
        <SearchableSelect
          onValueChange={(nextValue) =>
            onChange({ ...value, municipio_id: nextValue ? Number(nextValue) : undefined })
          }
          options={[
            { value: "", label: "Todos" },
            ...municipios.map((municipio) => ({
              value: String(municipio.id),
              label: municipio.nome,
              keywords: municipio.uf || ""
            }))
          ]}
          searchPlaceholder="Pesquisar município"
          title="Selecionar município"
          value={value.municipio_id ? String(value.municipio_id) : ""}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Orgao</label>
        <SearchableSelect
          onValueChange={(nextValue) =>
            onChange({ ...value, orgao_id: nextValue ? Number(nextValue) : undefined })
          }
          options={[
            { value: "", label: "Todos" },
            ...orgaos.map((orgao) => ({
              value: String(orgao.id),
              label: orgao.sigla || orgao.nome || `Orgao ${orgao.id}`,
              keywords: orgao.nome || ""
            }))
          ]}
          searchPlaceholder="Pesquisar órgão"
          title="Selecionar órgão"
          value={value.orgao_id ? String(value.orgao_id) : ""}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Partido vigente</label>
        <SearchableSelect
          onValueChange={(nextValue) =>
            onChange({ ...value, partido_id: nextValue ? Number(nextValue) : undefined })
          }
          options={[
            { value: "", label: "Todos" },
            ...partidos.map((partido) => ({
              value: String(partido.id),
              label: partido.sigla || partido.nome || `Partido ${partido.id}`,
              keywords: partido.nome || ""
            }))
          ]}
          searchPlaceholder="Pesquisar partido"
          title="Selecionar partido"
          value={value.partido_id ? String(value.partido_id) : ""}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Plano interno</label>
        <Input
          value={value.plano_interno ?? ""}
          onChange={(event) => onChange({ ...value, plano_interno: event.target.value || undefined })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Numero convenio</label>
        <Input
          value={value.numero_convenio ?? ""}
          onChange={(event) => onChange({ ...value, numero_convenio: event.target.value || undefined })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Valor em aberto min</label>
        <Input
          type="number"
          min={0}
          value={value.valor_em_aberto_min ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              valor_em_aberto_min: event.target.value ? Number(event.target.value) : undefined
            })
          }
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium">Valor em aberto max</label>
        <Input
          type="number"
          min={0}
          value={value.valor_em_aberto_max ?? ""}
          onChange={(event) =>
            onChange({
              ...value,
              valor_em_aberto_max: event.target.value ? Number(event.target.value) : undefined
            })
          }
        />
      </div>

      <div className="space-y-2 rounded-md border bg-muted/30 p-2">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.com_parcelas_em_aberto)}
            onCheckedChange={(checked) => onChange({ ...value, com_parcelas_em_aberto: Boolean(checked) })}
          />
          Com parcelas em aberto
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.prefeito_primeiro_mandato)}
            onCheckedChange={(checked) => onChange({ ...value, prefeito_primeiro_mandato: Boolean(checked) })}
          />
          Prefeito 1o mandato
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={Boolean(value.prefeito_segundo_mandato)}
            onCheckedChange={(checked) => onChange({ ...value, prefeito_segundo_mandato: Boolean(checked) })}
          />
          Prefeito 2o mandato
        </label>
      </div>

      <div className="md:col-span-4 flex justify-end">
        <Button variant="outline" onClick={onReset}>
          Limpar filtros
        </Button>
      </div>
    </div>
  );
}
