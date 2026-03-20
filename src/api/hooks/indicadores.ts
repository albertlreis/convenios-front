import { useQuery } from "@tanstack/react-query";
import { api } from "@/api/http";
import { parseItemResponse } from "@/api/pagination";

export function useIndicadoresHome() {
  return useQuery({
    queryKey: ["indicadores", "home"],
    queryFn: async () => {
      const response = await api.get("convenios/indicadores/home");
      return parseItemResponse<{
        convenios_encerrados: number;
        convenios_com_parcelas_em_aberto: number;
        valor_total_convenio: string;
        valor_pago_total: string;
        valor_em_aberto_total: string;
      }>(response.data);
    }
  });
}

export function useIndicadorQuantidadeComParcelasEmAberto() {
  return useQuery({
    queryKey: ["indicadores", "quantidade-aberto"],
    queryFn: async () => {
      const response = await api.get("convenios/indicadores/quantidade-com-parcelas-em-aberto");
      return parseItemResponse<{ quantidade: number }>(response.data);
    }
  });
}

export function useIndicadorValoresEmAberto() {
  return useQuery({
    queryKey: ["indicadores", "valores-aberto"],
    queryFn: async () => {
      const response = await api.get("convenios/indicadores/valores-em-aberto");
      return parseItemResponse<{
        valor_em_aberto_total: string;
        valor_previsto_total: string;
        valor_pago_total: string;
      }>(response.data);
    }
  });
}

export function useIndicadorPopulacaoAtendida() {
  return useQuery({
    queryKey: ["indicadores", "populacao-atendida"],
    queryFn: async () => {
      const response = await api.get("convenios/indicadores/populacao-atendida");
      return parseItemResponse<{ populacao_atendida: number }>(response.data);
    }
  });
}

export function useIndicadorEleitoresAtendidos() {
  return useQuery({
    queryKey: ["indicadores", "eleitores-atendidos"],
    queryFn: async () => {
      const response = await api.get("convenios/indicadores/eleitores-atendidos");
      return parseItemResponse<{ eleitores_atendidos: number }>(response.data);
    }
  });
}

export function useIndicadorPopulacaoPorRegiao() {
  return useQuery({
    queryKey: ["indicadores", "populacao-regiao"],
    queryFn: async () => {
      const response = await api.get("municipios/indicadores/populacao-por-regiao");
      const payload = response.data as
        | Array<{ regiao_id: number; regiao_descricao: string; populacao: number }>
        | { data?: Array<{ regiao_id: number; regiao_descricao: string; populacao: number }> };

      if (Array.isArray(payload)) {
        return payload;
      }

      if (payload && typeof payload === "object" && Array.isArray(payload.data)) {
        return payload.data;
      }

      return [];
    }
  });
}

export function useIndicadorEleitoresPorRegiao() {
  return useQuery({
    queryKey: ["indicadores", "eleitores-regiao"],
    queryFn: async () => {
      const response = await api.get("municipios/indicadores/eleitores-por-regiao");
      const payload = response.data as
        | Array<{ regiao_id: number; regiao_descricao: string; eleitores: number }>
        | { data?: Array<{ regiao_id: number; regiao_descricao: string; eleitores: number }> };

      if (Array.isArray(payload)) {
        return payload;
      }

      if (payload && typeof payload === "object" && Array.isArray(payload.data)) {
        return payload.data;
      }

      return [];
    }
  });
}
