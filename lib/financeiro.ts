/**
 * Formas de pagamento, categorias de saída e utilitários do financeiro.
 */

export const FORMAS_PAGAMENTO = [
  { value: "pix", label: "PIX", icone: "◈" },
  { value: "dinheiro", label: "Dinheiro", icone: "$" },
  { value: "cartao", label: "Cartão", icone: "▭" },
  { value: "transferencia", label: "Transferência", icone: "⇄" },
  { value: "outro", label: "Outro", icone: "…" },
] as const;

/** As três mais usadas no balcão (botões grandes). */
export const FORMAS_PAGAMENTO_RAPIDAS = FORMAS_PAGAMENTO.filter((forma) =>
  ["pix", "dinheiro", "cartao"].includes(forma.value)
);

export function nomeFormaPagamento(forma: string | null | undefined) {
  return FORMAS_PAGAMENTO.find((item) => item.value === forma)?.label ?? "Outro";
}

/** Converte "45,50", "1.045,50" ou "45.50" em número. Retorna null se inválido. */
export function lerValorEmReais(texto: string) {
  const limpo = texto.trim().replace(/^R\$\s*/, "");
  const normalizado = limpo.includes(",")
    ? limpo.replace(/\./g, "").replace(",", ".")
    : limpo;
  const numero = Number(normalizado);
  return limpo && Number.isFinite(numero) && numero >= 0 ? numero : null;
}

/** Valor no formato do campo de texto: 45.5 → "45,50". */
export function valorParaCampo(valor: number) {
  return valor.toFixed(2).replace(".", ",");
}

// Saídas ---------------------------------------------------------------------------

export const CATEGORIAS_DESPESA = [
  { value: "aluguel", label: "Aluguel" },
  { value: "contas", label: "Água, luz e internet" },
  { value: "produtos", label: "Produtos e materiais" },
  { value: "comissao", label: "Comissão" },
  { value: "vale", label: "Vale / adiantamento" },
  { value: "salario", label: "Salário" },
  { value: "manutencao", label: "Manutenção e equipamentos" },
  { value: "divulgacao", label: "Divulgação" },
  { value: "impostos", label: "Impostos e taxas" },
  { value: "sistemas", label: "Sistemas e assinaturas" },
  { value: "retirada", label: "Retirada do dono" },
  { value: "outros", label: "Outros" },
] as const;

/** Categorias que pedem o profissional (descontam da comissão a pagar). */
export const CATEGORIAS_DO_PROFISSIONAL = ["comissao", "vale", "salario"];

/** Categorias que abatem da comissão do profissional. */
export const CATEGORIAS_QUE_ABATEM_COMISSAO = ["comissao", "vale"];

export function nomeCategoria(categoria: string | null | undefined) {
  return CATEGORIAS_DESPESA.find((item) => item.value === categoria)?.label ?? "Outros";
}

// Datas ----------------------------------------------------------------------------

/** "YYYY-MM-DD" no fuso do navegador. */
export function dataLocalISO(data = new Date()) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

/** Data escolhida num campo de data → timestamp ao meio-dia (evita pular de dia pelo fuso). */
export function dataParaTimestamp(dataISO: string) {
  return new Date(`${dataISO}T12:00:00`).toISOString();
}

/** "YYYY-MM-DD" (coluna date) → Date local à meia-noite. */
export function lerDataSimples(dataISO: string) {
  const [ano, mes, dia] = dataISO.slice(0, 10).split("-").map(Number);
  return new Date(ano, mes - 1, dia);
}

export function formatarData(data: string | Date) {
  const valor = typeof data === "string" && data.length === 10 ? lerDataSimples(data) : new Date(data);
  return valor.toLocaleDateString("pt-BR");
}

/** Dias entre hoje e a data (negativo = já passou). */
export function diasAte(dataISO: string) {
  const hoje = lerDataSimples(dataLocalISO());
  const alvo = lerDataSimples(dataISO);
  return Math.round((alvo.getTime() - hoje.getTime()) / 86_400_000);
}

export const PERIODOS = [
  { value: "hoje", label: "Hoje" },
  { value: "ontem", label: "Ontem" },
  { value: "7dias", label: "7 dias" },
  { value: "mes", label: "Este mês" },
  { value: "mes_passado", label: "Mês passado" },
  { value: "personalizado", label: "Escolher datas" },
] as const;

export type Periodo = (typeof PERIODOS)[number]["value"];

/** Início (inclusive) e fim (exclusive) do período, no horário local. */
export function intervaloDoPeriodo(periodo: Periodo, de?: string, ate?: string) {
  const hoje = lerDataSimples(dataLocalISO());
  const somarDias = (data: Date, dias: number) =>
    new Date(data.getFullYear(), data.getMonth(), data.getDate() + dias);

  switch (periodo) {
    case "ontem":
      return { inicio: somarDias(hoje, -1), fim: hoje };
    case "7dias":
      return { inicio: somarDias(hoje, -6), fim: somarDias(hoje, 1) };
    case "mes":
      return {
        inicio: new Date(hoje.getFullYear(), hoje.getMonth(), 1),
        fim: new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1),
      };
    case "mes_passado":
      return {
        inicio: new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1),
        fim: new Date(hoje.getFullYear(), hoje.getMonth(), 1),
      };
    case "personalizado": {
      const inicio = de ? lerDataSimples(de) : hoje;
      const fim = somarDias(ate ? lerDataSimples(ate) : hoje, 1);
      return inicio < fim ? { inicio, fim } : { inicio: somarDias(fim, -1), fim: somarDias(inicio, 1) };
    }
    default:
      return { inicio: hoje, fim: somarDias(hoje, 1) };
  }
}

export function dentroDoIntervalo(data: Date, intervalo: { inicio: Date; fim: Date }) {
  return data >= intervalo.inicio && data < intervalo.fim;
}

// Exportação -----------------------------------------------------------------------

/** Baixa uma planilha CSV que abre direto no Excel em português. */
export function baixarPlanilha(nomeArquivo: string, linhas: (string | number)[][]) {
  const conteudo = linhas
    .map((linha) =>
      linha
        .map((celula) => {
          const texto = typeof celula === "number" ? celula.toFixed(2).replace(".", ",") : celula;
          return /[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
        })
        .join(";")
    )
    .join("\r\n");

  const arquivo = new Blob(["﻿" + conteudo], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = nomeArquivo;
  link.click();
  URL.revokeObjectURL(link.href);
}
