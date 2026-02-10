import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/http";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  showResource,
  updateResource
} from "@/api/crud";
import type { Convenio, ConvenioFilters, Parcela } from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";

const RESOURCE = "convenios";

export function useConvenios(filters: ConvenioFilters, options: ListOptions & { sort?: string }) {
  const sort = options.sort ?? "codigo";

  return useQuery({
    queryKey: [RESOURCE, filters, options, sort],
    queryFn: () =>
      listResource<Convenio>(
        RESOURCE,
        mergeListParams(
          {
            ...filters,
            com_parcelas_em_aberto: filters.com_parcelas_em_aberto ? 1 : undefined,
            prefeito_primeiro_mandato: filters.prefeito_primeiro_mandato ? 1 : undefined,
            prefeito_segundo_mandato: filters.prefeito_segundo_mandato ? 1 : undefined,
            sort
          },
          options
        )
      )
  });
}

export function useConvenio(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: () => showResource<Convenio>(RESOURCE, id as number)
  });
}

export function useConvenioParcelas(id?: number, onlyOpen = false, options?: ListOptions) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, id, onlyOpen ? "parcelas-aberto" : "parcelas", options],
    queryFn: () => {
      const endpoint = onlyOpen ? `${RESOURCE}/${id}/parcelas-em-aberto` : `${RESOURCE}/${id}/parcelas`;
      return listResource<Parcela>(endpoint, mergeListParams({}, options));
    }
  });
}

export function useCreateConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Record<string, unknown>) => createResource<Convenio>(RESOURCE, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
    }
  });
}

export function useUpdateConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Record<string, unknown> }) =>
      updateResource<Convenio>(RESOURCE, id, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", variables.id] });
    }
  });
}

export function useDeleteConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
    }
  });
}

export function useRestoreConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE] });
    }
  });
}

export function useFinanceiroByConvenio(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, id, "financeiro"],
    queryFn: async () => {
      const response = await api.get(`${RESOURCE}/${id}/financeiro`);
      return response.data as { data: Record<string, unknown> | null; warning?: string };
    }
  });
}
