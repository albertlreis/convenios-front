import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/http";
import type { DemografiaDetailPayload, DemografiaListPayload, DemografiaLookups } from "@/api/types";

interface DemografiaFilters {
  q?: string;
  municipio_id?: number;
  regiao_integracao_id?: number;
  ano?: number;
  ano_de?: number;
  ano_ate?: number;
  orderBy?: "ano_ref" | "municipio_nome" | "populacao" | "eleitores";
  direction?: "asc" | "desc";
}

interface PaginationParams {
  page?: number;
  per_page?: number;
}

export function useDemografia(filters: DemografiaFilters, pagination: PaginationParams) {
  return useQuery({
    queryKey: ["demografia", filters, pagination],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: DemografiaListPayload }>("demografia", {
        params: { ...filters, ...pagination },
      });
      return response.data.data;
    },
  });
}

export function useDemografiaLookups(q?: string, limit = 100) {
  return useQuery({
    queryKey: ["demografia", "lookups", q, limit],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: DemografiaLookups }>("demografia/lookups", {
        params: { q, limit },
      });
      return response.data.data;
    },
  });
}

export function useDemografiaMunicipioDetail(municipioId?: number) {
  return useQuery({
    enabled: Boolean(municipioId),
    queryKey: ["demografia", "municipio", municipioId],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: DemografiaDetailPayload }>(
        `demografia/municipios/${municipioId}`
      );
      return response.data.data;
    },
  });
}
