/**
 * Cookie da preferência "Manter minha conta conectada".
 * Sem ele, o proxy apaga a sessão do Supabase (ver lib/supabase/proxy.ts).
 */
export const COOKIE_MANTER_CONECTADO = "barber-system-manter-conectado";

/** 30 dias */
export const DURACAO_MANTER_CONECTADO = 60 * 60 * 24 * 30;

/** Marca o navegador como "manter conectado" (uso no navegador). */
export function manterConectadoNoNavegador() {
  document.cookie =
    `${COOKIE_MANTER_CONECTADO}=true; path=/; ` +
    `max-age=${DURACAO_MANTER_CONECTADO}; samesite=lax`;
}

/** Aceita só caminhos internos ("/algo"), nunca outro site. */
export function caminhoInternoSeguro(caminho: string | null, padrao = "/") {
  if (!caminho || !caminho.startsWith("/") || caminho.startsWith("//")) {
    return padrao;
  }
  return caminho;
}
