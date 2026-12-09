export type Entrada = {
  id: string;
  barbearia_id: string;
  agendamento_id: string | null;
  profissional_id: string | null;
  cliente_id: string | null;
  valor: number;
  forma_pagamento: string;
  status: string; // pago | pendente | cancelado
  descricao: string | null;
  data_pagamento: string;
  criado_em: string;
  origem?: string | null;
};

export type Saida = {
  id: string;
  barbearia_id: string;
  descricao: string;
  categoria: string;
  valor: number;
  forma_pagamento: string | null;
  status: string; // pago | pendente | cancelado
  data_vencimento: string;
  data_pagamento: string | null;
  profissional_id: string | null;
  recorrente: boolean;
  recorrencia_id: string | null;
  observacao: string | null;
  criado_em: string;
};

export type Opcao = { id: string; nome: string };

export type ProfissionalFinanceiro = Opcao & { comissao_percentual: number | null };

export type CobrancaPendente = {
  id: string;
  cliente_id: string | null;
  valor: number;
  data_vencimento: string;
  status: string;
  descricao: string | null;
};

export const CLASSE_CAMPO =
  "w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600";

export const CLASSE_ROTULO = "mb-2 block text-sm font-medium text-zinc-300";
