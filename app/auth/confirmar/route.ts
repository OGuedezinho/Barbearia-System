import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import {
  COOKIE_MANTER_CONECTADO,
  DURACAO_MANTER_CONECTADO,
  caminhoInternoSeguro,
} from "@/lib/sessao";

/*
 * Recebe os links enviados por e-mail pelo Supabase:
 *  - confirmação de cadastro  -> ?next=/criar-barbearia
 *  - recuperação de senha     -> ?next=/redefinir-senha
 *
 * Aceita os dois formatos do Supabase: ?code=... (padrão) e ?token_hash=...&type=...
 */

function urlDoSite(request: NextRequest, caminho: string) {
  // No Railway o site fica atrás de um proxy; usa o endereço público.
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const protocolo =
    request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol.replace(":", "");

  return new URL(caminho, host ? `${protocolo}://${host}` : request.nextUrl.origin);
}

export async function GET(request: NextRequest) {
  const parametros = request.nextUrl.searchParams;
  const code = parametros.get("code");
  const tokenHash = parametros.get("token_hash");
  const tipo = parametros.get("type") as EmailOtpType | null;
  const destino = caminhoInternoSeguro(parametros.get("next"));

  const supabase = await createClient();
  let confirmado = false;

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    confirmado = !error;
    if (error) console.error("Erro ao confirmar link (code):", error.message);
  } else if (tokenHash && tipo) {
    const { error } = await supabase.auth.verifyOtp({ type: tipo, token_hash: tokenHash });
    confirmado = !error;
    if (error) console.error("Erro ao confirmar link (token):", error.message);
  }

  if (!confirmado) {
    return NextResponse.redirect(urlDoSite(request, "/login?aviso=link-invalido"));
  }

  const resposta = NextResponse.redirect(urlDoSite(request, destino));

  // Sem esta preferência o proxy descartaria a sessão recém-criada.
  resposta.cookies.set(COOKIE_MANTER_CONECTADO, "true", {
    path: "/",
    maxAge: DURACAO_MANTER_CONECTADO,
    sameSite: "lax",
  });

  return resposta;
}
