import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/http";
import type { FinanceiroPI } from "@/api/types";

export function useFinanceiroByPi(pi?: string) {
  return useQuery({
    enabled: Boolean(pi),
    queryKey: ["financeiro", "pi", pi],
    queryFn: async () => {
      const response = await api.get(`financeiro/pi/${pi}`);
      return response.data as { data: FinanceiroPI | null };
    }
  });
}
