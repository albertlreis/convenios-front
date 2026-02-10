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
  deleted_at?: string | null;
}

export interface Municipio {
  id: number;
  nome: string;
  uf: string;
  codigo_ibge?: string | null;
  codigo_tse?: number | null;
  regiao_id?: number | null;
  regiao_integracao?: RegiaoIntegracao | null;
  demografias?: MunicipioDemografia[];
  deleted_at?: string | null;
}

export interface Orgao {
  id: number;
  sigla?: string | null;
  nome?: string | null;
  deleted_at?: string | null;
}

export interface Partido {
  id: number;
  sigla?: string | null;
  nome?: string | null;
  numero?: number | null;
  deleted_at?: string | null;
}

export interface Prefeito {
  id: number;
  nome_completo?: string | null;
  nome_urna?: string | null;
  data_nascimento?: string | null;
  chave?: string | null;
  deleted_at?: string | null;
}

export interface Eleicao {
  id: number;
  municipio_id?: number | null;
  ano_eleicao?: number | null;
  dt_eleicao?: string | null;
  turno?: number | null;
  cd_eleicao?: string | null;
  cargo?: string | null;
  tipo?: string | null;
  municipio?: Municipio | null;
  deleted_at?: string | null;
}

export type SituacaoMandato = "EM_EXERCICIO" | "AFASTADO" | "CASSADO" | "INTERINO" | "ENCERRADO";

export interface MandatoPrefeito {
  id: number;
  municipio_id?: number | null;
  prefeito_id?: number | null;
  partido_id?: number | null;
  eleicao_id?: number | null;
  inicio?: string | null;
  fim?: string | null;
  mandato_consecutivo?: 1 | 2 | null;
  reeleito?: boolean | null;
  situacao?: SituacaoMandato | null;
  municipio?: Municipio | null;
  prefeito?: Prefeito | null;
  partido?: Partido | null;
  eleicao?: Eleicao | null;
  deleted_at?: string | null;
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