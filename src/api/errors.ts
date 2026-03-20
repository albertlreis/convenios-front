import type { AxiosError } from "axios";

export interface ApiError {
  status?: number;
  message: string;
  validationErrors?: Record<string, string[]>;
  raw?: unknown;
}

export function normalizeApiError(error: AxiosError | unknown): ApiError {
  if (error && typeof error === "object" && "message" in error && typeof error.message === "string") {
    return error as ApiError;
  }

  const unknownError = {
    message: "Erro inesperado na requisicao.",
    raw: error
  } satisfies ApiError;

  if (!error || typeof error !== "object" || !("isAxiosError" in error)) {
    return unknownError;
  }

  const axiosError = error as AxiosError<{ message?: string; errors?: Record<string, string[]> }>;
  const status = axiosError.response?.status;
  const data = axiosError.response?.data;

  if (status === 422) {
    const firstMessage = data?.errors
      ? Object.values(data.errors)
          .flat()
          .filter(Boolean)[0]
      : undefined;

    return {
      status,
      message: firstMessage || "Falha de validacao.",
      validationErrors: data?.errors,
      raw: error
    };
  }

  if (status === 409) {
    return {
      status,
      message: data?.message || "Operacao bloqueada por regra de negocio.",
      raw: error
    };
  }

  return {
    status,
    message: data?.message || axiosError.message || "Erro de rede.",
    raw: error
  };
}
