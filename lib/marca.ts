/**
 * Identidade do produto. Para trocar o nome do sistema, altere apenas aqui.
 */
export const MARCA = {
  nome: "BarberDeck",
  slogan: "Gestão para barbearias",
  descricao:
    "Agenda, clientes, profissionais e financeiro da sua barbearia em um só lugar.",
  /** WhatsApp de suporte e comprovantes (somente números, com DDI 55). */
  whatsapp: "5544998125790",
};

export const LINK_WHATSAPP_SUPORTE = `https://wa.me/${MARCA.whatsapp}`;

/**
 * Quem presta o serviço. A lei de vendas pela internet (Decreto 7.962/2013) exige mostrar
 * nome, CPF ou CNPJ e endereço de quem vende. PREENCHA antes de vender:
 * os dados aparecem nos Termos de uso e na Política de reembolso.
 */
export const RESPONSAVEL = {
  /** Nome completo ou razão social. */
  nome: "Gabriel Augusto Guedes de Oliveira",
  /** CPF ou CNPJ (com pontuação). */
  documento: "148.081.649-30",
  /** Cidade e estado, ex.: "Maringá/PR". Também define o foro dos Termos. */
  cidade: "Cidade Gaúcha/PR",
};
