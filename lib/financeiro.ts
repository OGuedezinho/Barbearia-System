/**
 * Formas de pagamento usadas na agenda, nos planos de cortes e no financeiro.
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
