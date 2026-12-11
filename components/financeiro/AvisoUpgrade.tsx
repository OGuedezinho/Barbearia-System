"use client";

import Link from "next/link";
import { JanelaModal } from "./Comuns";

const RECURSOS_COMPLETOS = [
  "Contas a pagar com vencimento e aviso de conta vencida",
  "Contas fixas que se repetem todo mês sozinhas",
  "Comissões e vales de cada profissional",
  "Relatório por forma de pagamento, origem e categoria",
  "Exportar planilha para o Excel",
  "Qualquer período: mês passado, datas personalizadas",
  "Planos de cortes para seus clientes",
];

/** Explica que o recurso é do plano Profissional e leva para a tela de planos. */
export default function AvisoUpgrade({ recurso, onFechar }: { recurso: string; onFechar: () => void }) {
  return (
    <JanelaModal titulo="Disponível no plano Profissional" onFechar={onFechar} largura="max-w-md">
      <div className="space-y-5">
        <div className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <span className="text-2xl">🔒</span>
          <p className="text-sm text-zinc-300">
            <strong className="text-white">{recurso}</strong> faz parte do financeiro completo, nos planos
            Profissional e Premium.
          </p>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">O financeiro completo tem:</p>
          <ul className="space-y-1.5 text-sm text-zinc-400">
            {RECURSOS_COMPLETOS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-emerald-400">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onFechar}
            className="rounded-xl border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Agora não
          </button>
          <Link
            href="/precos?plano=profissional"
            className="rounded-xl bg-white px-5 py-3 text-center text-sm font-semibold text-zinc-950 hover:bg-zinc-200"
          >
            Fazer upgrade
          </Link>
        </div>
      </div>
    </JanelaModal>
  );
}
