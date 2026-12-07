"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { FORMAS_PAGAMENTO_RAPIDAS } from "@/lib/financeiro";

type Props = {
  cobrancaId: string;
  /** Chamado depois de pago, para recarregar a lista. */
  onPago: () => void;
};

/**
 * Registra o pagamento de uma cobrança de plano de cortes.
 * O banco lança no financeiro, renova o plano e gera a próxima cobrança
 * (função pagar_cobranca_plano em supabase/financeiro_automatico.sql).
 */
export default function RegistrarPagamentoCobranca({ cobrancaId, onPago }: Props) {
  const [aberto, setAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function pagar(forma: string) {
    setSalvando(true);
    setErro("");

    const { error } = await createClient().rpc("pagar_cobranca_plano", {
      p_cobranca_id: cobrancaId,
      p_forma_pagamento: forma,
    });

    setSalvando(false);

    if (error) {
      console.error("Erro ao registrar pagamento da cobrança:", error);
      setErro(error.message || "Não foi possível registrar o pagamento.");
      return;
    }

    setAberto(false);
    onPago();
  }

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-zinc-200"
      >
        Registrar pagamento
      </button>
    );
  }

  return (
    <div className="flex flex-col items-end gap-1.5">
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <span className="text-xs text-zinc-500">Pago com:</span>
        {FORMAS_PAGAMENTO_RAPIDAS.map((forma) => (
          <button
            key={forma.value}
            type="button"
            disabled={salvando}
            onClick={() => pagar(forma.value)}
            className="rounded-lg border border-zinc-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-50"
          >
            {forma.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="px-1.5 text-xs text-zinc-500 hover:text-white"
        >
          ×
        </button>
      </div>
      {erro && <p className="max-w-xs text-right text-xs text-red-400">{erro}</p>}
    </div>
  );
}
