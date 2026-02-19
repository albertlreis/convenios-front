import axios from "axios";
import { api } from "@/api/http";

const DEFAULT_TIMEOUT_MS = 3_000;
const DEFAULT_MIN_INTERVAL_MS = 60_000;

type HealthCheckResult = { ok: boolean; status?: number };

let lastCheckedAt: number | null = null;
let lastResult: HealthCheckResult | null = null;
let inFlightCheck: Promise<HealthCheckResult> | null = null;

export async function checkBackendHealth(options?: {
  timeoutMs?: number;
  force?: boolean;
  minIntervalMs?: number;
}): Promise<HealthCheckResult> {
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const force = options?.force ?? false;
  const minIntervalMs = options?.minIntervalMs ?? DEFAULT_MIN_INTERVAL_MS;

  if (inFlightCheck) {
    return inFlightCheck;
  }

  const now = Date.now();
  if (!force && lastResult && lastCheckedAt && now - lastCheckedAt < minIntervalMs) {
    return lastResult;
  }

  const controller = new AbortController();
  const timeoutId = globalThis.setTimeout(() => controller.abort(), timeoutMs);

  const run = (async () => {
    try {
      const response = await api.get("health", {
        signal: controller.signal,
        validateStatus: () => true
      });

      lastResult = { ok: true, status: response.status };
      return lastResult;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        lastResult = { ok: true, status: error.response.status };
        return lastResult;
      }

      lastResult = { ok: false };
      return lastResult;
    } finally {
      lastCheckedAt = Date.now();
      globalThis.clearTimeout(timeoutId);
    }
  })();

  inFlightCheck = run.finally(() => {
    inFlightCheck = null;
  });

  return inFlightCheck;
}
