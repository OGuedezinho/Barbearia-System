"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  diasRestantes,
  nomePlanoSistema,
  type StatusAssinaturaSistema,
} from "@/lib/planos-sistema";

const AVISAR_COM_DIAS = 5;

/**
 * Faixa no topo do dashboard avisando sobre o teste grátis
 * ou sobre a mensalidade perto de vencer.
 * O bloqueio de verdade é feito no proxy (lib/supabase/proxy.ts).
 */
export default function AvisoAssinatura() {
  const [status, setStatus] = useState<StatusAssinaturaSistema | null>(null);

  useEffect(() => {
    let ativo = true;

    createClient()
      .rpc("status_assinatura_sistema")
      .then(({ data, error }) => {
        if (!ativo || error || !Array.isArray(data) || !data[0]) return;
        setStatus(data[0] as StatusAssinaturaSistema);
      });

    return () => {
      ativo = false;
    };
  }, []);

  if (!status) return null;

  const dias = diasRestantes(status.acesso_ate);
  const emTeste = status.plano_sistema === "teste";

  if (!emTeste && dias > AVISAR_COM_DIAS) return null;

  const textoDias =
    dias <= 1 ? "termina hoje" : `termina em ${dias} dias`;

  const mensagem = emTeste
    ? `Seu teste grátis ${textoDias}.`
    : `Seu plano ${nomePlanoSistema(status.plano_sistema)} ${textoDias}.`;

  const urgente = dias <= 2;

  return (
    <div
      className={`flex flex-col gap-3 border-b px-4 py-3 pl-20 text-sm sm:flex-row sm:items-center sm:justify-between lg:pl-6 ${
        urgente
          ? "border-red-500/30 bg-red-500/10 text-red-200"
          : "border-amber-400/20 bg-amber-400/10 text-amber-200"
      }`}
    >
      <p>
        <span className="font-semibold">{mensagem}</span>{" "}
        <span className="text-zinc-400">
          Escolha um plano para continuar usando o sistema sem interrupção.
        </span>
      </p>

      <Link
        href="/precos#planos"
        className="shrink-0 self-start rounded-lg bg-amber-400 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:bg-amber-300 sm:self-auto"
      >
        Ver planos
      </Link>
    </div>
  );
}
