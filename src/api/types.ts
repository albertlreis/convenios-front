export interface ApiLinks {
  first?: string | null;
  last?: string | null;
  prev?: string | null;
  next?: string | null;
}

export interface ApiMeta {
  current_page?: number;
  from?: number | null;
  last_page?: number;
  path?: string;
  per_page?: number;
  to?: number | null;
  total?: number;
}

export interface ApiResult<T> {
  data: T;
  meta?: ApiMeta;
  links?: ApiLinks;
  raw?: unknown;
}

export interface RegiaoIntegracao {
  id: number;
  descricao: string;
}

export interface MunicipioDemografia {
  id: number;
  municipio_id: number;
  ano_ref: number;
  populacao: number;
  eleitores: number;
}

export interface Municipio {
  id: number;
  nome: string;
  uf: string;
  codigo_ibge?: string | null;
  codigo_tse?: number | null;
  codigo_sigplan?: number | null;
  regiao_id?: number | null;
  regiao_integracao?: RegiaoIntegracao | null;
  demografias?: MunicipioDemografia[];
}

export interface Orgao {
  id: number;
  sigla?: string | null;
  nome?: string | null;
  codigo_sigplan?: number | null;
  deleted_at?: string | null;
}

export interface Partido {
  id: number;
  legacy_id?: number | null;
  sigla?: string | null;
  nome?: string | null;
  numero?: number | null;
}

export interface Prefeito {
  id: number;
  legacy_id?: number | null;
  nome_completo?: string | null;
  nome_urna?: string | null;
  dt_nascimento?: string | null;
}

export interface MandatoPrefeito {
  id: number;
  legacy_id?: number | null;
  municipio_id?: number | null;
  prefeito_id?: number | null;
  partido_id?: number | null;
  ano_eleicao?: number | null;
  cd_eleicao?: number | null;
  dt_eleicao?: string | null;
  nr_turno?: number | null;
  nr_candidato?: number | null;
  mandato_inicio?: string | null;
  mandato_fim?: string | null;
  mandato_consecutivo?: 1 | 2 | null;
  reeleito?: boolean | null;
  municipio?: Municipio | null;
  prefeito?: Prefeito | null;
  partido?: Partido | null;
}

export interface Parcela {
  id: number;
  convenio_id?: number | null;
  numero?: number | null;
  valor_previsto?: string | number | null;
  valor_pago?: string | number | null;
  data_pagamento?: string | null;
  nota_empenho?: string | null;
  data_ne?: string | null;
  valor_empenhado?: string | number | null;
  situacao?: "PREVISTA" | "PAGA" | "CANCELADA" | null;
  observacoes?: string | null;
  convenio?: Convenio;
  deleted_at?: string | null;
}

export interface ConvenioParcelasAgg {
  parcelas_total: number;
  parcelas_pagas: number;
  parcelas_em_aberto: number;
  valor_previsto_total: string;
  valor_pago_total: string;
  valor_em_aberto_total: string;
}

export interface Convenio {
  id: number;
  orgao_id?: number | null;
  numero_convenio?: string | null;
  codigo?: string | null;
  municipio_beneficiario_id?: number | null;
  convenente_nome?: string | null;
  convenente_municipio_id?: number | null;
  plano_interno?: string | null;
  objeto?: string | null;
  grupo_despesa?: string | null;
  data_inicio?: string | null;
  data_fim?: string | null;
  valor_orgao?: string | number | null;
  valor_contrapartida?: string | number | null;
  valor_aditivo?: string | number | null;
  valor_total_informado?: string | number | null;
  valor_total_calculado?: string | number | null;
  parcelas_agg?: ConvenioParcelasAgg;
  orgao?: Orgao | null;
  municipio_beneficiario?: Municipio | null;
  municipio_convenente?: Municipio | null;
  parcelas?: Parcela[];
  deleted_at?: string | null;
}

export interface FinanceiroPI {
  pif_PI?: string;
  pif_ano?: number;
  doa_Inicial?: number | string;
  pif_Dotacao_Atual?: number | string;
  pif_Credito_a_Emp?: number | string;
  pif_Credito_Emp?: number | string;
  pif_Valor_Liquidado?: number | string;
  pif_Valor_a_Liquidar?: number | string;
  pif_Valor_Pago?: number | string;
  pif_Valor_a_Pagar?: number | string;
  Geracao?: string;
}

export interface ConvenioFilters {
  municipio_id?: number;
  regiao_id?: number;
  orgao_id?: number;
  plano_interno?: string;
  plano_interno_like?: boolean;
  numero_convenio?: string;
  com_parcelas_em_aberto?: boolean;
  valor_em_aberto_min?: number;
  valor_em_aberto_max?: number;
  partido_id?: number;
  prefeito_primeiro_mandato?: boolean;
  prefeito_segundo_mandato?: boolean;
  populacao_min?: number;
  populacao_max?: number;
  eleitores_min?: number;
  eleitores_max?: number;
}

export interface ConvenioImportRowPreview {
  id: number;
  row_number: number;
  status: string;
  issues: Array<string | { type?: string; field?: string; message?: string }>;
  normalized_data: Record<string, unknown>;
}

export interface ConvenioImportPendingItem {
  id: number;
  source_sheet: string;
  source_row_number?: number | null;
  reference_key?: string | null;
  reason: string;
  payload?: Record<string, unknown> | null;
  resolved_at?: string | null;
}

export interface ConvenioImportData {
  id: number;
  arquivo_nome: string;
  status: string;
  total_lista_rows: number;
  total_parcelas_rows: number;
  total_pi_rows: number;
  total_issues: number;
  total_processados: number;
  total_pendencias: number;
  resumo?: Record<string, unknown> | null;
  confirmado_em?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  preview?: {
    lista_rows?: ConvenioImportRowPreview[];
    parcelas_rows?: ConvenioImportRowPreview[];
    pi_rows?: ConvenioImportRowPreview[];
    pending_items?: ConvenioImportPendingItem[];
  };
}
