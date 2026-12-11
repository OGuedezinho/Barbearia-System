/**
 * Consentimento de cookies (LGPD).
 * O Google Analytics só é carregado depois que o visitante clica em "Aceitar".
 */

/** ID do Google Analytics 4 (ex.: G-ABC123XYZ). Sem ele, o aviso de cookies nem aparece. */
export const ID_GOOGLE_ANALYTICS = process.env.NEXT_PUBLIC_GA_ID ?? "";

export type Consentimento = "aceito" | "recusado";

const CHAVE = "barberdeck-consentimento-cookies";

/** Evento para reabrir o aviso (link "Preferências de cookies"). */
export const EVENTO_ABRIR_PREFERENCIAS = "barberdeck:preferencias-cookies";

export function lerConsentimento(): Consentimento | null {
  try {
    const valor = localStorage.getItem(CHAVE);
    return valor === "aceito" || valor === "recusado" ? valor : null;
  } catch {
    return null;
  }
}

export function salvarConsentimento(valor: Consentimento) {
  try {
    localStorage.setItem(CHAVE, valor);
  } catch {
    // Navegador sem armazenamento (modo privado antigo): vale só para esta visita.
  }
}

/** Apaga os cookies do Google Analytics (_ga, _ga_XXXX) deste site. */
export function apagarCookiesDoAnalytics() {
  const dominios = ["", window.location.hostname, `.${window.location.hostname.replace(/^www\./, "")}`];

  for (const cookie of document.cookie.split(";")) {
    const nome = cookie.split("=")[0].trim();
    if (!nome.startsWith("_ga") && nome !== "_gid") continue;

    for (const dominio of dominios) {
      document.cookie = `${nome}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${dominio ? `; domain=${dominio}` : ""}`;
    }
  }
}

export function abrirPreferenciasDeCookies() {
  window.dispatchEvent(new Event(EVENTO_ABRIR_PREFERENCIAS));
}
