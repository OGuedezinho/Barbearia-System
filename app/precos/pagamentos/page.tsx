
"use client";

import { useState } from "react";
import Link from "next/link";

const PIX_COPIA_E_COLA: string = "00020126360014br.gov.bcb.pix0114+55449981257905204000053039865406100.005802BR5924Gabriel Augusto  Guedes 6009Sao Paulo62240520daqr166709815849238463043A92";

export default function PagamentoPage() {
  const [copiado, setCopiado] = useState(false);

  async function copiarPix() {
    try {
      await navigator.clipboard.writeText(PIX_COPIA_E_COLA);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      alert("Não foi possível copiar. Selecione e copie o código manualmente.");
    }
  }

  return (
    <main className="min-h-screen bg-[#09090b] px-5 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href="/precos"
          className="text-sm text-zinc-400 transition hover:text-amber-400"
        >
          ← Voltar aos planos
        </Link>

        <div className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-900 p-6 sm:p-10">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-amber-400">
              Barber System
            </p>

            <h1 className="mt-4 text-3xl font-black">
              Pagamento do plano Básico
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              Escaneie o QR Code ou utilize o Pix copia e cola.
            </p>

            <p className="mt-7 text-5xl font-black">
              R$ 100,00
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Assinatura mensal por barbearia
            </p>
          </div>

          <div className="mt-10 rounded-2xl bg-white p-4">
            <img
              src="/qr-pix-basico.jpeg"
              alt="QR Code Pix do plano Básico"
              className="mx-auto w-full max-w-xs"
            />
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-bold">
              Pix copia e cola
            </h2>

            <div className="mt-3 break-all rounded-xl border border-zinc-700 bg-zinc-950 p-4 text-sm text-zinc-400">
              {PIX_COPIA_E_COLA === "COLE_SEU_PIX_AQUI"
                ? "O código Pix será configurado aqui."
                : PIX_COPIA_E_COLA}
            </div>

            <button
              type="button"
              onClick={copiarPix}
              disabled={PIX_COPIA_E_COLA === "COLE_SEU_PIX_AQUI"}
              className="mt-4 w-full rounded-xl bg-amber-400 px-5 py-4 font-bold text-zinc-950 transition hover:bg-amber-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copiado ? "Pix copiado!" : "Copiar código Pix"}
            </button>
          </div>

          <div className="mt-8 rounded-xl border border-amber-400/20 bg-amber-400/5 p-5">
            <h2 className="font-bold text-amber-400">
              Importante
            </h2>

            <p className="mt-2 text-sm leading-7 text-zinc-300">
              Após realizar o pagamento, aguarde a confirmação do
              recebimento. A liberação do plano será feita manualmente
              após a conferência do pagamento.
            </p>
          </div>

          <p className="mt-8 text-center text-xs leading-6 text-zinc-500">
            Em caso de dúvidas sobre o pagamento, entre em contato
            com o responsável pelo Barber System.
          </p>
        </div>
      </div>
    </main>
  );
}
