import type { Metadata } from "next";
import Link from "next/link";
import CartaoPlano from "@/components/site/CartaoPlano";
import Logo from "@/components/site/Logo";
import { PLANOS_SISTEMA, buscarPlanoSistema } from "@/lib/planos-sistema";
import { MARCA } from "@/lib/marca";

/*
 * Escolha do plano (somente para quem está logado; o proxy protege).
 *
 * Chega aqui:
 *  - depois de criar a conta e a barbearia, vindo de um plano da página inicial (?plano=...)
 *  - pela faixa de aviso do dashboard
 *  - quando o acesso vence (?status=expirado)
 */

export const metadata: Metadata = {
  title: `Escolha seu plano | ${MARCA.nome}`,
};

export default async function EscolherPlano({ searchParams }: PageProps<"/precos">) {
  const { plano, status } = await searchParams;
  const planoEscolhido = buscarPlanoSistema(typeof plano === "string" ? plano : null);
  const acessoExpirado = status === "expirado";
  const precisaUpgrade = status === "upgrade";

  return (
    <div className="min-h-screen w-full bg-zinc-950 text-white">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo href="/dashboard" />

          {!acessoExpirado && (
            <Link
              href="/dashboard"
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Ir para o painel
            </Link>
          )}
        </div>
      </header>

      <main id="planos" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">
        {acessoExpirado && (
          <div className="mx-auto mb-12 max-w-3xl rounded-xl border border-red-900 bg-red-950/40 p-5 text-center">
            <p className="font-semibold text-red-300">O acesso da sua barbearia expirou.</p>
            <p className="mt-2 text-sm text-zinc-300">
              Seus dados estão guardados. Escolha um plano abaixo para liberar o painel novamente.
            </p>
          </div>
        )}

        {precisaUpgrade && (
          <div className="mx-auto mb-12 max-w-3xl rounded-xl border border-zinc-700 bg-zinc-900 p-5 text-center">
            <p className="font-semibold">Esse recurso não faz parte do plano Básico.</p>
            <p className="mt-2 text-sm text-zinc-400">
              O Financeiro completo (contas a pagar, comissões, relatórios e planilha) e os Planos
              de cortes estão disponíveis nos planos Profissional e Premium.
            </p>
          </div>
        )}

        <div className="mb-14 text-center">
          <p className="mb-3 text-[11px] uppercase tracking-widest text-zinc-500">
            {planoEscolhido ? "Último passo" : "Planos"}
          </p>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {planoEscolhido ? "Confirme seu plano" : "Escolha seu plano"}
          </h1>
          <p className="mx-auto mt-4 max-w-xl leading-7 text-zinc-400">
            {planoEscolhido
              ? `Você escolheu o plano ${planoEscolhido.nome}. Confirme abaixo ou troque por outro, e faça o pagamento pelo Pix.`
              : "Escolha o plano ideal para sua barbearia e faça o pagamento pelo Pix."}
          </p>
        </div>

        <div className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-6">
          {PLANOS_SISTEMA.map((opcao) => (
            <CartaoPlano
              key={opcao.id}
              plano={opcao}
              href={`/precos/pagamentos?plano=${opcao.id}`}
              textoBotao="Contratar plano"
              variante={
                planoEscolhido
                  ? opcao.id === planoEscolhido.id
                    ? "selecionado"
                    : "normal"
                  : opcao.destaque
                    ? "destaque"
                    : "normal"
              }
            />
          ))}
        </div>

        <p className="mx-auto mt-10 max-w-2xl text-center text-sm leading-6 text-zinc-500">
          Pagamento mensal via Pix. Após o pagamento, envie o comprovante pelo WhatsApp; o acesso é
          liberado por mais 1 mês após a conferência.
          {!acessoExpirado && (
            <>
              {" "}
              <Link href="/dashboard" className="font-semibold text-white hover:underline">
                Agora não, voltar ao painel
              </Link>
              .
            </>
          )}
        </p>
      </main>
    </div>
  );
}
