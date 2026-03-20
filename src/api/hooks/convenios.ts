import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/http";
import {
  createResource,
  deleteResource,
  listResource,
  restoreResource,
  updateResource
} from "@/api/crud";
import type {
  Convenio,
  ConvenioDetailPayload,
  ConvenioFilters,
  ConvenioLookupData,
  ConveniosExcelExportConfig,
  Parcela
} from "@/api/types";
import { mergeListParams, type ListOptions } from "@/api/hooks/common";
import type { ParsedList } from "@/api/pagination";

const RESOURCE = "convenios";

async function downloadFile(
  url: string,
  contentType: string,
  fallbackName: string
) {
  const response = await api.get(url, {
    responseType: "blob"
  });

  const blob = new Blob([response.data], { type: contentType });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fallbackName;
  link.click();
  URL.revokeObjectURL(objectUrl);
}

export async function downloadConvenioPdf(id: number, fileName?: string) {
  const fallbackName = fileName && fileName.trim() ? fileName.trim() : `convenio-${id}.pdf`;
  return downloadFile(
    `${RESOURCE}/${id}/pdf`,
    "application/pdf",
    fallbackName.endsWith(".pdf") ? fallbackName : `${fallbackName}.pdf`
  );
}
export async function downloadConveniosExcel(
  filters: ConvenioFilters,
  config: ConveniosExcelExportConfig,
  fileName?: string
) {
  const params = {
    ...filters,
    com_parcelas_em_aberto:
      filters.com_parcelas_em_aberto === undefined ? undefined : filters.com_parcelas_em_aberto ? 1 : 0,
    pi: filters.pi?.length ? filters.pi : undefined,
    columns: config.columns,
    expand_open_parcelas: config.expand_open_parcelas ? 1 : 0,
    open_parcelas_limit: config.expand_open_parcelas ? config.open_parcelas_limit ?? 1 : undefined
  };

  const fallbackName =
    fileName && fileName.trim() ? fileName.trim() : `convenios-filtrados-${new Date().toISOString().slice(0, 10)}.xlsx`;

  const response = await api.get(`${RESOURCE}/export/excel`, {
    params,
    responseType: "blob"
  });

  const blob = new Blob([response.data], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fallbackName.endsWith(".xlsx") ? fallbackName : `${fallbackName}.xlsx`;
  link.click();
  URL.revokeObjectURL(objectUrl);
}

export function useConvenios(filters: ConvenioFilters, options: ListOptions & { sort?: string }) {
  const orderBy = filters.orderBy ?? "updated_at";
  const direction = filters.direction ?? "desc";

  return useQuery({
    queryKey: [RESOURCE, "list", filters, options, orderBy, direction],
    queryFn: async () => {
      const params = mergeListParams(
        {
          ...filters,
          orderBy,
          direction,
          com_parcelas_em_aberto: filters.com_parcelas_em_aberto === undefined ? undefined : filters.com_parcelas_em_aberto ? 1 : 0,
          pi: filters.pi?.length ? filters.pi : undefined
        },
        options
      );

      const response = await api.get(RESOURCE, { params });
      const payload = response.data as {
        sucesso?: boolean;
        data?: {
          results?: Convenio[];
          pagination?: { page?: number; perPage?: number; total?: number; lastPage?: number };
        };
      };

      if (payload?.sucesso && payload?.data?.results) {
        return {
          items: payload.data.results,
          pagination: {
            currentPage: Number(payload.data.pagination?.page ?? 1),
            perPage: Number(payload.data.pagination?.perPage ?? params.per_page ?? 15),
            total: Number(payload.data.pagination?.total ?? payload.data.results.length),
            totalPages: Number(payload.data.pagination?.lastPage ?? 1)
          },
          raw: response.data
        } satisfies ParsedList<Convenio>;
      }

      return listResource<Convenio>(RESOURCE, params);
    }
  });
}

export function useConvenio(id?: number) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail", id],
    queryFn: async () => {
      const response = await api.get(`${RESOURCE}/${id}`);
      const payload = response.data as {
        data?: {
          convenio?: Convenio;
        };
      };

      if (payload?.data?.convenio) {
        return payload.data.convenio;
      }

      return response.data?.data as Convenio;
    }
  });
}

export function useConvenioDetail(id?: number, params?: { parcelas_page?: number; parcelas_per_page?: number; parcela_situacao?: string }) {
  return useQuery({
    enabled: Boolean(id),
    queryKey: [RESOURCE, "detail-payload", id, params],
    queryFn: async () => {
      const response = await api.get(`${RESOURCE}/${id}`, { params });
      const payload = response.data as { data?: ConvenioDetailPayload };
      return payload.data as ConvenioDetailPayload;
    }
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

export function useConvenioLookups(q?: string, limit = 100) {
  return useQuery({
    queryKey: [RESOURCE, "filtros", q, limit],
    queryFn: async () => {
      const response = await api.get(`${RESOURCE}/filtros`, {
        params: {
          q: q || undefined,
          limit
        }
      });

      const payload = response.data as { data?: ConvenioLookupData };
      return payload.data as ConvenioLookupData;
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
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "list"] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", variables.id] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail-payload", variables.id] });
    }
  });
}

export function useDeleteConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteResource(RESOURCE, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "list"] });
    }
  });
}

export function useRestoreConvenio() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => restoreResource(RESOURCE, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "list"] });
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
