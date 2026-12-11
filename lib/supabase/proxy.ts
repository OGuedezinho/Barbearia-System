import { createServerClient } from "@supabase/ssr";
import {
  NextResponse,
  type NextRequest,
} from "next/server";

import { COOKIE_MANTER_CONECTADO as PREFERENCIA_COOKIE } from "@/lib/sessao";
import { telaBloqueadaNoPlano } from "@/lib/planos-sistema";

export async function updateSession(
  request: NextRequest
) {
  /*
   * ========================================
   * VERIFICAR PREFERÊNCIA DE LOGIN
   * ========================================
   *
   * Se o cookie não existir, significa que
   * o usuário NÃO escolheu manter a conta
   * conectada de forma permanente.
   *
   * Como esse cookie é de sessão quando
   * a opção está desmarcada, ele desaparece
   * quando o navegador é encerrado.
   */

  const preferencia =
    request.cookies.get(
      PREFERENCIA_COOKIE
    )?.value;

  const manterConectado =
    preferencia === "true";

  /*
   * ========================================
   * LIMPAR SESSÃO ANTIGA
   * ========================================
   *
   * Se o navegador foi fechado e aberto
   * novamente, a preferência "false" de
   * sessão não existe mais.
   *
   * Nesse caso removemos os cookies do
   * Supabase antes de verificar a sessão.
   */

  /*
   * Exceção: links de e-mail (/auth/confirmar).
   * Eles precisam do cookie do Supabase que
   * guarda o código de verificação.
   */

  const linkDeEmail =
    request.nextUrl.pathname.startsWith("/auth/");

  if (!manterConectado && !preferencia && !linkDeEmail) {
    const resposta =
      NextResponse.next({
        request,
      });

    const cookies =
      request.cookies.getAll();

    for (const cookie of cookies) {
      /*
       * Os cookies utilizados pelo Supabase
       * normalmente começam com "sb-".
       */

      if (
        cookie.name.startsWith("sb-")
      ) {
        resposta.cookies.delete(
          cookie.name
        );
      }
    }

    /*
     * Também removemos os cookies da
     * requisição atual para impedir que
     * o Supabase reutilize a sessão.
     */

    for (const cookie of cookies) {
      if (
        cookie.name.startsWith("sb-")
      ) {
        request.cookies.delete(
          cookie.name
        );
      }
    }
  }

  /*
   * ========================================
   * CLIENTE SUPABASE
   * ========================================
   */

  let supabaseResponse =
    NextResponse.next({
      request,
    });

  const supabase =
    createServerClient(
      process.env
        .NEXT_PUBLIC_SUPABASE_URL!,
      process.env
        .NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({
                name,
                value,
              }) => {
                request.cookies.set(
                  name,
                  value
                );
              }
            );

            supabaseResponse =
              NextResponse.next({
                request,
              });

            cookiesToSet.forEach(
              ({
                name,
                value,
                options,
              }) => {
                supabaseResponse.cookies.set(
                  name,
                  value,
                  options
                );
              }
            );
          },
        },
      }
    );

  /*
   * ========================================
   * VERIFICAR SESSÃO
   * ========================================
   */

  const {
    data: claimsData,
    error,
  } =
    await supabase.auth.getClaims();

  const claims =
    error
      ? null
      : claimsData?.claims;

  /*
   * ========================================
   * REDIRECIONAMENTOS
   * ========================================
   */

  const caminho = request.nextUrl.pathname;

  function redirecionar(
    pathname: string,
    search = ""
  ) {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    url.search = search;

    const resposta = NextResponse.redirect(url);

    // Mantém a sessão renovada pelo Supabase.
    supabaseResponse.cookies
      .getAll()
      .forEach((cookie) =>
        resposta.cookies.set(cookie)
      );

    return resposta;
  }

  /*
   * VISITANTE (não logado)
   *
   * - dashboard / criar barbearia -> login
   * - nova senha sem link válido  -> esqueci minha senha
   * - pagamento de um plano      -> criar conta com o plano
   * - escolha de plano           -> página inicial
   */

  if (!claims) {
    if (
      caminho.startsWith("/dashboard") ||
      caminho.startsWith("/criar-barbearia")
    ) {
      return redirecionar("/login");
    }

    if (caminho.startsWith("/redefinir-senha")) {
      return redirecionar("/recuperar-senha");
    }

    if (caminho.startsWith("/precos/pagamentos")) {
      const plano =
        request.nextUrl.searchParams.get("plano");

      return redirecionar(
        "/cadastro",
        plano ? `?plano=${encodeURIComponent(plano)}` : ""
      );
    }

    if (caminho.startsWith("/precos")) {
      return redirecionar("/");
    }

    return supabaseResponse;
  }

  /*
   * USUÁRIO LOGADO
   *
   * - página inicial -> dashboard (ou criar barbearia, se ainda não tiver)
   * - dashboard com acesso vencido -> planos
   *
   * Se a consulta falhar (ex.: migração
   * assinatura_sistema.sql ainda não
   * executada), o acesso NÃO é bloqueado.
   */

  if (
    caminho === "/" ||
    caminho.startsWith("/dashboard")
  ) {
    const { data: status, error: erroStatus } =
      await supabase.rpc(
        "status_assinatura_sistema"
      );

    const assinatura =
      !erroStatus && Array.isArray(status)
        ? status[0]
        : null;

    if (caminho === "/") {
      const semBarbearia =
        !erroStatus && !assinatura;

      return redirecionar(
        semBarbearia
          ? "/criar-barbearia"
          : "/dashboard"
      );
    }

    if (assinatura && !assinatura.ativo) {
      return redirecionar(
        "/precos",
        "?status=expirado"
      );
    }

    // Tela que não faz parte do plano (ex.: Planos de cortes no Básico).
    if (
      assinatura &&
      telaBloqueadaNoPlano(
        assinatura.plano_sistema,
        caminho
      )
    ) {
      return redirecionar(
        "/precos",
        "?status=upgrade"
      );
    }
  }

  return supabaseResponse;
}
