import axios from "axios";
import { normalizeApiError } from "@/api/errors";
import { publishToast } from "@/app/toastBus";
import { emitBackendSignal } from "@/app/backendStatusBus";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  timeout: 20_000,
  headers: {
    Accept: "application/json"
  }
});

api.interceptors.response.use(
  (response) => {
    emitBackendSignal("up");
    return response;
  },
  (error) => {
    if (axios.isAxiosError(error) && error.response) {
      emitBackendSignal("up");
    } else {
      emitBackendSignal("down");
    }

    const normalized = normalizeApiError(error);

    if (normalized.status === 404) {
      publishToast({ title: "Nao encontrado", description: normalized.message, variant: "error" });
    } else if (normalized.status === 413) {
      publishToast({ title: "Arquivo muito grande", description: normalized.message, variant: "error" });
    } else if ((normalized.status ?? 0) >= 500) {
      publishToast({ title: "Erro inesperado", description: normalized.message, variant: "error" });
    } else if (normalized.status === 422) {
      publishToast({ title: "Validacao", description: normalized.message, variant: "error" });
    }

    return Promise.reject(normalized);
  }
);
