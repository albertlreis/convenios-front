import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/http";
import type { ConvenioImportData } from "@/api/types";

interface ImportEnvelope<T> {
  sucesso: boolean;
  mensagem: string;
  data: T;
}

const RESOURCE = "imports/convenios";

function toEnvelope<T>(payload: unknown): ImportEnvelope<T> {
  return payload as ImportEnvelope<T>;
}

export function useImportConveniosHistory() {
  return useQuery({
    queryKey: [RESOURCE, "history"],
    queryFn: async () => {
      const response = await api.get(RESOURCE);
      return toEnvelope<ConvenioImportData[]>(response.data).data;
    }
  });
}

export function useConvenioImport(importId?: number) {
  return useQuery({
    enabled: Boolean(importId),
    queryKey: [RESOURCE, "detail", importId],
    queryFn: async () => {
      const response = await api.get(`${RESOURCE}/${importId}`);
      return toEnvelope<ConvenioImportData>(response.data).data;
    }
  });
}

export function useUploadConvenioImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("arquivo", file);

      const response = await api.post(`${RESOURCE}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      return toEnvelope<ConvenioImportData>(response.data).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "history"] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", data.id] });
    }
  });
}

export function useConfirmConvenioImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ importId, batchSize }: { importId: number; batchSize?: number }) => {
      const response = await api.post(`${RESOURCE}/confirm`, {
        import_id: importId,
        batch_size: batchSize
      });

      return toEnvelope<ConvenioImportData>(response.data).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "history"] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", data.id] });
    }
  });
}

