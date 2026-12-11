"use client";

import { ID_GOOGLE_ANALYTICS, abrirPreferenciasDeCookies } from "@/lib/cookies";

/** Link para mudar a escolha de cookies (só aparece com o Analytics configurado). */
export default function LinkPreferenciasCookies({ className = "" }: { className?: string }) {
  if (!ID_GOOGLE_ANALYTICS) return null;

  return (
    <button type="button" onClick={abrirPreferenciasDeCookies} className={className}>
      Preferências de cookies
    </button>
  );
}
