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

export interface User {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  force_password_change: boolean;
  deleted_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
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
  convenios_vinculados_count?: number;
  pode_excluir?: boolean;
  deleted_at?: string | null;
}

export interface Partido {
  id: number;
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
  situacao_financeira?: "PAGA" | "EM_ABERTO" | null;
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
  ano_referencia?: number | null;
  municipio_id?: number | null;
  convenente_nome?: string | null;
  plano_interno?: string | null;
  planos_internos?: string[];
  planos_internos_detalhes?: Array<{ id: number; codigo: string }>;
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
  municipio?: Municipio | null;
  parcelas?: Parcela[];
  updated_at?: string | null;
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
  q?: string;
  municipio_id?: number;
  orgao_id?: number;
  situacao_financeira?: "EM_ABERTO" | "QUITADO";
  vigencia_de?: string;
  vigencia_ate?: string;
  data_pagamento_de?: string;
  data_pagamento_ate?: string;
  plano_interno?: string;
  pi?: string[];
  pi_codigo?: string;
  numero_convenio?: string;
  com_parcelas_em_aberto?: boolean;
  partido_id?: number;
  prefeito_primeiro_mandato?: boolean;
  prefeito_segundo_mandato?: boolean;
  valor_total_min?: number;
  valor_total_max?: number;
  valor_em_aberto_min?: number;
  valor_em_aberto_max?: number;
  orderBy?: string;
  direction?: "asc" | "desc";
}

export interface ConvenioLookupData {
  orgaos: Array<{ id: number; sigla?: string | null; nome?: string | null }>;
  municipios: Array<{ id: number; nome: string; uf?: string | null }>;
  planos_internos: Array<{ id: number; codigo: string }>;
}

export type ConvenioExportColumnId =
  | "orgao"
  | "municipio"
  | "numero_convenio"
  | "objeto"
  | "parcelas_total"
  | "parcelas_pagas"
  | "valor_orgao"
  | "valor_contrapartida"
  | "valor_total"
  | "valor_pago"
  | "valor_em_aberto"
  | "planos_internos"
  | "situacao_financeira"
  | "convenente_nome";

export interface ConveniosExcelExportConfig {
  columns: ConvenioExportColumnId[];
  expand_open_parcelas?: boolean;
  open_parcelas_limit?: number;
}

export interface ConvenioDetailPayload {
  convenio: Convenio;
  agregados: {
    total_parcelas: number;
    parcelas_pagas: number;
    parcelas_em_aberto: number;
    valor_total_parcelas: string;
    valor_pago: string;
    valor_em_aberto: string;
    percentual_execucao: string;
  };
  parcelas: {
    results: Parcela[];
    pagination: {
      page: number;
      perPage: number;
      total: number;
      lastPage: number;
    };
  };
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

export interface ConvenioImportUploadResult {
  original_name: string;
  import_id: number | null;
  status: "OK" | "ERRO";
  pendencias_count: number;
  rows: {
    lista: number;
    parcelas: number;
    plano_interno: number;
  };
  errors: string[];
}

export interface ConvenioImportResumoPiConfirmacao {
  sync_solicitado?: boolean;
  sync_executado?: boolean;
  sync_ignorado_motivo?: string | null;
  linhas_processadas?: number;
  pendencias?: number;
  convenios_tocados_total?: number;
  convenios_resolvidos_total?: number;
  pi_upsert_rows_total?: number;
  pi_removidos_total?: number;
  orgaos_nao_encontrados_total?: number;
  orgaos_validos_na_planilha?: string[];
  convenios_nao_encontrados_total?: number;
  convenios_nao_encontrados_lista?: string[];
  convenios_nao_encontrados_por_orgao?: Record<string, number>;
  convenios_excluidos_total?: number;
  convenios_duplicados_excluidos_total?: number;
}

export interface ConvenioImportResumoPi {
  tipo?: string;
  sheets?: {
    plano_interno?: {
      encontrada?: boolean;
      rows?: number;
    };
  };
  convenios_nao_encontrados_total?: number;
  convenios_nao_encontrados_lista?: string[];
  convenios_nao_encontrados_por_orgao?: Record<string, number>;
  confirmacao_pi_por_orgao?: ConvenioImportResumoPiConfirmacao;
}

export interface DemografiaListItem {
  id: number;
  municipio_id: number;
  ano_ref: number;
  populacao: number;
  eleitores: number | null;
  municipio: {
    id: number;
    nome: string;
    uf: string;
    regiao_integracao_id: number | null;
    regiao_integracao_descricao: string | null;
  };
}

export interface DemografiaListPayload {
  results: DemografiaListItem[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    lastPage: number;
  };
  meta: {
    kpis: {
      total_registros: number;
      total_municipios: number;
      total_populacao: number;
      total_eleitores: number;
      media_populacao: number;
      media_eleitores: number;
    };
    series: Array<{ ano_ref: number; populacao_total: number; eleitores_total: number }>;
    filtros_aplicados?: Record<string, unknown>;
  };
}

export interface DemografiaDetailPayload {
  municipio: {
    id: number;
    nome: string;
    uf: string;
    regiao_integracao: { id: number; descricao: string } | null;
  };
  series: Array<{ id: number; ano_ref: number; populacao: number; eleitores: number | null }>;
  indicadores: {
    ano_mais_recente: number | null;
    populacao_mais_recente: number | null;
    eleitores_mais_recente: number | null;
    total_registros: number;
  };
}

export interface DemografiaLookups {
  municipios: Array<{ id: number; nome: string; uf: string; regiao_id?: number | null }>;
  regioes: Array<{ id: number; descricao: string }>;
  anos: number[];
}

export interface EleitoralListItem {
  id: number;
  municipio_id: number;
  prefeito_id: number;
  partido_id: number | null;
  ano_eleicao: number;
  cd_eleicao: number;
  dt_eleicao: string;
  nr_turno: number;
  nr_candidato: number | null;
  mandato_inicio: string;
  mandato_fim: string;
  mandato_consecutivo: number | null;
  reeleito: boolean | null;
  municipio: { id: number; nome: string; uf: string };
  prefeito: { id: number; nome_completo: string; nome_urna: string | null };
  partido: { id: number; sigla: string; nome: string } | null;
}

export interface EleitoralListPayload {
  results: EleitoralListItem[];
  pagination: {
    page: number;
    perPage: number;
    total: number;
    lastPage: number;
  };
  meta: {
    kpis: {
      total_mandatos: number;
      total_municipios: number;
      total_prefeitos: number;
      total_partidos: number;
    };
    distribuicao_partidos: Array<{ partido: string; total: number }>;
    filtros_aplicados?: Record<string, unknown>;
  };
}

export interface EleitoralDetailPayload {
  municipio: {
    id: number;
    nome: string;
    uf: string;
    regiao_integracao: { id: number; descricao: string } | null;
  };
  anos_disponiveis: number[];
  mandatos: Array<{
    id: number;
    ano_eleicao: number;
    cd_eleicao: number;
    dt_eleicao: string;
    nr_turno: number;
    nr_candidato: number | null;
    mandato_inicio: string;
    mandato_fim: string;
    mandato_consecutivo: number | null;
    reeleito: boolean | null;
    prefeito: { id: number; nome_completo: string; nome_urna: string | null } | null;
    partido: { id: number; sigla: string; nome: string } | null;
  }>;
  kpis: {
    total_mandatos: number;
    total_partidos: number;
    total_prefeitos: number;
  };
}

export interface EleitoralLookups {
  municipios: Array<{ id: number; nome: string; uf: string }>;
  partidos: Array<{ id: number; sigla?: string | null; nome?: string | null }>;
  anos: number[];
}
