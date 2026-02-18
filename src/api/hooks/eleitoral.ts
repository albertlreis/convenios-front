import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/http";
import type { EleitoralDetailPayload, EleitoralListPayload, EleitoralLookups } from "@/api/types";

interface EleitoralFilters {
  q?: string;
  municipio_id?: number;
  ano_eleicao?: number;
  partido_id?: number;
  vigente_hoje?: boolean;
  orderBy?: "ano_eleicao" | "municipio_nome" | "partido_sigla" | "prefeito_nome" | "mandato_inicio";
  direction?: "asc" | "desc";
}

interface PaginationParams {
  page?: number;
  per_page?: number;
}

export function useEleitoral(filters: EleitoralFilters, pagination: PaginationParams) {
  return useQuery({
    queryKey: ["eleitoral", filters, pagination],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: EleitoralListPayload }>("eleitoral", {
        params: { ...filters, ...pagination },
      });
      return response.data.data;
    },
  });
}

export function useEleitoralLookups(q?: string, limit = 100) {
  return useQuery({
    queryKey: ["eleitoral", "lookups", q, limit],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: EleitoralLookups }>("eleitoral/lookups", {
        params: { q, limit },
      });
      return response.data.data;
    },
  });
}

export function useEleitoralMunicipioDetail(municipioId?: number) {
  return useQuery({
    enabled: Boolean(municipioId),
    queryKey: ["eleitoral", "municipio", municipioId],
    queryFn: async () => {
      const response = await api.get<{ sucesso: boolean; data: EleitoralDetailPayload }>(
        `eleitoral/municipios/${municipioId}`
      );
      return response.data.data;
    },
  });
}
