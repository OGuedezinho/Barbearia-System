/**
 * Status de agendamento.
 * Aceita variações gravadas no banco ("Concluída", "finalizado", "cancelada"...).
 */

export type StatusAgendamento = "agendado" | "confirmado" | "concluido" | "cancelado";

export function normalizarStatus(status: string | null | undefined): StatusAgendamento {
  const valor = (status || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim();

  if (valor === "confirmado") return "confirmado";
  if (["concluido", "concluida", "finalizado", "finalizada"].includes(valor)) return "concluido";
  if (["cancelado", "cancelada"].includes(valor)) return "cancelado";
  return "agendado";
}

const TEXTO_STATUS: Record<StatusAgendamento, string> = {
  agendado: "Agendado",
  confirmado: "Confirmado",
  concluido: "Concluído",
  cancelado: "Cancelado",
};

export function textoStatus(status: string | null | undefined) {
  return TEXTO_STATUS[normalizarStatus(status)];
}
