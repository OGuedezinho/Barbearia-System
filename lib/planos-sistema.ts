import { MARCA } from "@/lib/marca";

/**
 * Planos de assinatura do sistema (o que a barbearia paga para usar o sistema).
 * Não confundir com os "planos de cortes" que a barbearia vende aos clientes (dashboard/planos).
 */

export type IdPlanoSistema = "basico" | "profissional" | "premium";

export type PlanoSistema = {
  id: IdPlanoSistema;
  nome: string;
  valor: number;
  descricao: string;
  recursos: string[];
  destaque?: boolean;
};

export const DIAS_TESTE_GRATIS = 7;

/** Dados do recebedor do PIX. */
export const RECEBEDOR_PIX = {
  chave: "+5544998125790",
  nome: "Gabriel Augusto  Guedes ",
  cidade: "Sao Paulo",
};

/** WhatsApp que recebe os comprovantes. */
export const WHATSAPP_COMPROVANTE = MARCA.whatsapp;

export const PLANOS_SISTEMA: PlanoSistema[] = [
  {
    id: "basico",
    nome: "Básico",
    valor: 100,
    descricao: "O essencial para organizar sua barbearia.",
    recursos: [
      "Agenda semanal com arrastar e soltar",
      "Cadastro e histórico de clientes",
      "Gerenciamento de serviços",
      "1 profissional ativo",
      "Painel com resumo do dia e faturamento",
      "Financeiro simples: caixa do dia, entradas e saídas",
      "Confirmação de horário pelo WhatsApp",
      "Acesso pelo celular ou computador",
    ],
  },
  {
    id: "profissional",
    nome: "Profissional",
    valor: 145,
    descricao: "Mais controle para quem quer crescer.",
    destaque: true,
    recursos: [
      "Tudo do plano Básico",
      "Até 5 profissionais ativos",
      "Financeiro completo: contas a pagar, relatórios e planilha",
      "Comissão de cada profissional calculada automaticamente",
      "Planos de cortes para seus clientes",
      "Atendimentos pelo plano direto na agenda",
    ],
  },
  {
    id: "premium",
    nome: "Premium",
    valor: 170,
    descricao: "Para equipes maiores.",
    recursos: [
      "Tudo do plano Profissional",
      "Profissionais ilimitados",
      "Prioridade no suporte pelo WhatsApp",
      "Acesso antecipado a novos recursos",
    ],
  },
];

export function buscarPlanoSistema(id: string | null | undefined) {
  return PLANOS_SISTEMA.find((plano) => plano.id === id) ?? null;
}

export function nomePlanoSistema(id: string | null | undefined) {
  if (id === "teste") return "Teste grátis";
  return buscarPlanoSistema(id)?.nome ?? "—";
}

/*
 * Telas do dashboard que não fazem parte de cada plano.
 * (O limite de profissionais é aplicado no banco: supabase/limites_planos.sql.)
 */

const TELAS_BLOQUEADAS: Partial<Record<string, string[]>> = {
  basico: ["/dashboard/planos"],
};

export function telaBloqueadaNoPlano(plano: string | null | undefined, caminho: string) {
  return (TELAS_BLOQUEADAS[plano ?? ""] ?? []).some(
    (tela) => caminho === tela || caminho.startsWith(tela + "/")
  );
}

/**
 * Financeiro completo (contas a pagar, comissões, relatório, planilha e qualquer período).
 * O Básico tem o financeiro simples. Teste grátis e plano desconhecido têm o completo.
 * O banco também bloqueia contas a pagar no Básico (supabase/financeiro_plano_basico.sql).
 */
export function temFinanceiroCompleto(plano: string | null | undefined) {
  return plano !== "basico";
}

/*
 * Plano escolhido na página inicial.
 * Fica guardado no navegador enquanto a pessoa cria a conta,
 * confirma o e-mail, entra e cadastra a barbearia.
 */

const CHAVE_PLANO_ESCOLHIDO = "barber-system-plano-escolhido";

export function salvarPlanoEscolhido(id: string | null) {
  if (buscarPlanoSistema(id)) {
    localStorage.setItem(CHAVE_PLANO_ESCOLHIDO, id!);
  } else {
    localStorage.removeItem(CHAVE_PLANO_ESCOLHIDO);
  }
}

export function lerPlanoEscolhido(): IdPlanoSistema | null {
  return buscarPlanoSistema(localStorage.getItem(CHAVE_PLANO_ESCOLHIDO))?.id ?? null;
}

export function limparPlanoEscolhido() {
  localStorage.removeItem(CHAVE_PLANO_ESCOLHIDO);
}

/** Para onde mandar quem acabou de entrar / criou a barbearia. */
export function destinoAposEntrar() {
  const plano = lerPlanoEscolhido();
  return plano ? `/precos?plano=${plano}` : "/dashboard";
}

export type StatusAssinaturaSistema = {
  barbearia_id: string;
  barbearia_nome: string;
  plano_sistema: string;
  acesso_ate: string;
  ativo: boolean;
};

/** Dias inteiros restantes até o fim do acesso (0 se já venceu). */
export function diasRestantes(acessoAte: string) {
  const diferenca = new Date(acessoAte).getTime() - Date.now();
  return Math.max(0, Math.ceil(diferenca / (1000 * 60 * 60 * 24)));
}
