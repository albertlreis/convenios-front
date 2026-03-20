import axios from "axios";
import { normalizeApiError } from "@/api/errors";
import { publishToast } from "@/app/toastBus";
import { emitBackendSignal } from "@/app/backendStatusBus";

type AuthFailurePayload = {
  status: number;
  message: string;
  forcePasswordChange?: boolean;
};

let authFailureHandler: ((payload: AuthFailurePayload) => void) | null = null;

export function setAuthFailureHandler(handler: ((payload: AuthFailurePayload) => void) | null) {
  authFailureHandler = handler;
}

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  timeout: 20_000,
  withCredentials: true,
  headers: {
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest"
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
    const responseData =
      axios.isAxiosError(error) && error.response && typeof error.response.data === "object" && error.response.data
        ? (error.response.data as { force_password_change?: boolean; message?: string })
        : undefined;

    if (normalized.status === 401) {
      authFailureHandler?.({
        status: 401,
        message: normalized.message
      });
    }

    if (normalized.status === 403 && normalized.message === "Usuário inativo. Acesso bloqueado.") {
      authFailureHandler?.({
        status: 403,
        message: normalized.message
      });
    }

    if (normalized.status === 423 && responseData?.force_password_change) {
      authFailureHandler?.({
        status: 423,
        message: normalized.message,
        forcePasswordChange: true
      });
    }

    if (normalized.status === 404) {
      publishToast({ title: "Nao encontrado", description: normalized.message, variant: "error" });
    } else if (normalized.status === 413) {
      publishToast({ title: "Arquivo muito grande", description: normalized.message, variant: "error" });
    } else if (normalized.status === 409) {
      publishToast({ title: "Operacao bloqueada", description: normalized.message, variant: "error" });
    } else if (normalized.status === 423) {
      publishToast({ title: "Ação bloqueada", description: normalized.message, variant: "error" });
    } else if ((normalized.status ?? 0) >= 500) {
      publishToast({ title: "Erro inesperado", description: normalized.message, variant: "error" });
    } else if (normalized.status === 422) {
      publishToast({ title: "Validacao", description: normalized.message, variant: "error" });
    }

    return Promise.reject(normalized);
  }
);
