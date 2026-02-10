import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import type { Convenio, MandatoPrefeito, Municipio } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";
import { isDateVigenteHoje } from "@/utils/dates";

const RESOURCE = "municipios";
const MANDATOS_RESOURCE = "mandatos";

export function useMunicipios(options?: ListOptions) {
  return useQuery({
    queryKey: [RESOURCE, options],
    queryFn: () => listResource<Municipio>(RESOURCE, mergeListParams({}, options))
  });
}

export function useMunicipio(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<Municipio>(RESOURCE, id as number)
  });
}

export function useMunicipioConvenios(municipioId?: number) {
  return useQuery({
    enabled: Boolean(municipioId),
    queryKey: ["convenios", "municipio", municipioId],
    queryFn: () =>
      listResource<Convenio>("convenios", {
        municipio_id: municipioId,
        per_page: 100,
        sort: "codigo"
      })
  });
}

export function useMandatosVigentesMunicipio(municipioId?: number) {
  return useQuery({
    enabled: Boolean(municipioId),
    queryKey: [MANDATOS_RESOURCE, "vigentes", municipioId],
    queryFn: async () => {
      const list = await listResource<MandatoPrefeito>(MANDATOS_RESOURCE, {
        municipio_id: municipioId,
        vigente_hoje: 1,
        per_page: 200
      });

      const vigentes = list.items.filter((mandato) => {
        const situacao = mandato.situacao;
        const situacaoVigente = situacao === "EM_EXERCICIO" || situacao === "AFASTADO" || situacao === "INTERINO";
        return situacaoVigente && isDateVigenteHoje(mandato.inicio, mandato.fim);
      });

      return {
        ...list,
        items: vigentes,
        todo: "TODO backend: expor filtro dedicado vigente_hoje e municipio_id em /mandatos"
      };
    }
  });
}

export function useCreateMunicipio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<Municipio>(RESOURCE, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useUpdateMunicipio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<Municipio>(RESOURCE, id, payload),
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", vars.id] });
    }
  });
}

export function useDeleteMunicipio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}

export function useRestoreMunicipio() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [RESOURCE] })
  });
}