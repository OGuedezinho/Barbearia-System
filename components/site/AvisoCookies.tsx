"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { GoogleAnalytics } from "@next/third-parties/google";
import {
  EVENTO_ABRIR_PREFERENCIAS,
  ID_GOOGLE_ANALYTICS,
  apagarCookiesDoAnalytics,
  lerConsentimento,
  salvarConsentimento,
  type Consentimento,
} from "@/lib/cookies";

/**
 * Aviso de cookies + Google Analytics.
 * O Analytics só é carregado depois do "Aceitar". Ao recusar depois de ter aceitado,
 * os cookies do Analytics são apagados e a página é recarregada sem ele.
 */
export default function AvisoCookies() {
  const [consentimento, setConsentimento] = useState<Consentimento | null>(null);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!ID_GOOGLE_ANALYTICS) return;

    const atual = lerConsentimento();
    setConsentimento(atual);
    setAberto(atual === null);

    const abrir = () => setAberto(true);
    window.addEventListener(EVENTO_ABRIR_PREFERENCIAS, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_PREFERENCIAS, abrir);
  }, []);

  if (!ID_GOOGLE_ANALYTICS) return null;

  function escolher(valor: Consentimento) {
    const tinhaAceitado = consentimento === "aceito";
    salvarConsentimento(valor);
    setConsentimento(valor);
    setAberto(false);

    if (valor === "recusado" && tinhaAceitado) {
      // O script já carregado não tem como ser descarregado: desliga, limpa e recarrega.
      (window as unknown as Record<string, boolean>)[`ga-disable-${ID_GOOGLE_ANALYTICS}`] = true;
      apagarCookiesDoAnalytics();
      window.location.reload();
    }
  }

  return (
    <>
      {consentimento === "aceito" && <GoogleAnalytics gaId={ID_GOOGLE_ANALYTICS} />}

      {aberto && (
        <div
          role="dialog"
          aria-live="polite"
          aria-label="Aviso de cookies"
          className="fixed inset-x-0 bottom-0 z-[70] p-3 sm:p-4"
        >
          <div className="mx-auto flex max-w-4xl flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/95 p-5 text-white shadow-2xl backdrop-blur md:flex-row md:items-center">
            <p className="flex-1 text-sm leading-relaxed text-zinc-300">
              Usamos cookies essenciais para o site funcionar e, com a sua permissão, cookies do
              Google Analytics para entender como o site é usado e melhorá-lo. Nenhum dado é usado
              para publicidade.{" "}
              <Link href="/privacidade#cookies" className="font-medium text-white underline underline-offset-2">
                Saiba mais
              </Link>
            </p>
            <div className="flex shrink-0 gap-2">
              <button
                type="button"
                onClick={() => escolher("recusado")}
                className="flex-1 rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 md:flex-none"
              >
                Recusar
              </button>
              <button
                type="button"
                onClick={() => escolher("aceito")}
                className="flex-1 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 md:flex-none"
              >
                Aceitar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
