import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api/http";
import type { ConvenioImportData, ConvenioImportUploadResult } from "@/api/types";
import { publishToast } from "@/app/toastBus";
import type { ApiError } from "@/api/errors";

interface ImportEnvelope<T> {
  sucesso: boolean;
  mensagem: string;
  data: T;
}

const RESOURCE = "imports/convenios";

function toEnvelope<T>(payload: unknown): ImportEnvelope<T> {
  return payload as ImportEnvelope<T>;
}

function toUploadResults(payload: unknown): ConvenioImportUploadResult[] {
  if (Array.isArray(payload)) {
    return payload as ConvenioImportUploadResult[];
  }

  const single = payload as ConvenioImportData;

  return [
    {
      original_name: single.arquivo_nome,
      import_id: single.id,
      status: "OK",
      pendencias_count: single.total_pendencias ?? 0,
      rows: {
        lista: single.total_lista_rows ?? 0,
        parcelas: single.total_parcelas_rows ?? 0,
        plano_interno: single.total_pi_rows ?? 0
      },
      errors: []
    }
  ];
}

function notifyImportError(error: unknown, fallbackTitle: string) {
  const apiError = error as ApiError;
  if (!apiError?.status) {
    return;
  }

  if (apiError.status === 413) {
    publishToast({
      title: "Arquivo acima do limite",
      description: "Reduza o tamanho da planilha e tente novamente.",
      variant: "error"
    });
    return;
  }

  if (apiError.status === 422) {
    publishToast({
      title: "Validacao da planilha",
      description: apiError.message || "Confira as colunas e dados obrigatorios.",
      variant: "error"
    });
    return;
  }

  if (apiError.status >= 500) {
    publishToast({
      title: fallbackTitle,
      description: "Falha interna no servidor durante a importacao.",
      variant: "error"
    });
  }
}

export async function uploadPlanoInterno(file: File): Promise<ConvenioImportData> {
  const formData = new FormData();
  formData.append("arquivo", file);

  const response = await api.post(`${RESOURCE}/upload-pi`, formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });

  return toEnvelope<ConvenioImportData>(response.data).data;
}

export async function confirmPlanoInterno(importId: number, sync: boolean): Promise<ConvenioImportData> {
  const response = await api.post(`${RESOURCE}/${importId}/confirm-pi?sync=${sync ? 1 : 0}`, undefined, {
    timeout: 120_000
  });

  return toEnvelope<ConvenioImportData>(response.data).data;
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
    mutationFn: async (files: File[]) => {
      if (files.length === 0) {
        return [];
      }

      const formData = new FormData();
      if (files.length === 1) {
        formData.append("arquivo", files[0]);
      } else {
        files.forEach((file) => formData.append("files[]", file));
      }

      const response = await api.post(`${RESOURCE}/upload`, formData, {
        headers: {
          "Content-Type": "multipart/form-data"
        }
      });

      return toUploadResults(toEnvelope<unknown>(response.data).data);
    },
    onSuccess: (results) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "history"] });
      results
        .map((result) => result.import_id)
        .filter((importId): importId is number => typeof importId === "number")
        .forEach((importId) => {
          queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", importId] });
        });
    },
    onError: (error) => notifyImportError(error, "Erro ao enviar planilhas")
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

export function useUploadPlanoInternoImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: uploadPlanoInterno,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "history"] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", data.id] });
    },
    onError: (error) => notifyImportError(error, "Erro ao enviar planilha")
  });
}

export function useConfirmPlanoInternoImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ importId, sync }: { importId: number; sync: boolean }) => confirmPlanoInterno(importId, sync),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "history"] });
      queryClient.invalidateQueries({ queryKey: [RESOURCE, "detail", data.id] });
    },
    onError: (error) => notifyImportError(error, "Erro ao confirmar atualizacao de PI")
  });
}
