import axios from "axios";
import { api } from "@/api/http";

const DEFAULT_TIMEOUT_MS = 3_000;

export async function checkBackendHealth(timeoutMs = DEFAULT_TIMEOUT_MS): Promise<{ ok: boolean; status?: number }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await api.get("health", {
      signal: controller.signal,
      validateStatus: () => true
    });

    return { ok: true, status: response.status };
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      return { ok: true, status: error.response.status };
    }

    return { ok: false };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
