import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { checkBackendHealth } from "@/services/backendHealth";
import { api } from "@/api/http";

vi.mock("@/api/http", () => ({
  api: {
    get: vi.fn()
  }
}));

describe("backendHealth", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-02-18T12:00:00Z"));
    vi.mocked(api.get).mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("reaproveita resultado em cache dentro da janela de throttle", async () => {
    vi.mocked(api.get).mockResolvedValue({ status: 200 });

    await checkBackendHealth({ force: true });
    await checkBackendHealth();

    expect(api.get).toHaveBeenCalledTimes(1);
  });

  it("forca nova verificacao quando force=true", async () => {
    vi.mocked(api.get).mockResolvedValue({ status: 200 });

    await checkBackendHealth({ force: true });
    await checkBackendHealth({ force: true });

    expect(api.get).toHaveBeenCalledTimes(2);
  });

  it("compartilha promise em voo para evitar chamadas duplicadas", async () => {
    let resolveFirst!: (value: { status: number }) => void;
    vi.mocked(api.get).mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveFirst = resolve;
        })
    );

    const first = checkBackendHealth({ force: true });
    const second = checkBackendHealth({ force: true });

    expect(api.get).toHaveBeenCalledTimes(1);

    resolveFirst({ status: 200 });
    await expect(first).resolves.toEqual({ ok: true, status: 200 });
    await expect(second).resolves.toEqual({ ok: true, status: 200 });
  });
});
