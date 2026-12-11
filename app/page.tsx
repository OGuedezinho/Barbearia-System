import type { Metadata } from "next";
import Link from "next/link";
import CartaoPlano from "@/components/site/CartaoPlano";
import { IconeCheck, IconeSeta } from "@/components/site/Icones";
import Logo from "@/components/site/Logo";
import LinkPreferenciasCookies from "@/components/site/LinkPreferenciasCookies";
import { DIAS_TESTE_GRATIS, PLANOS_SISTEMA } from "@/lib/planos-sistema";
import { LINK_WHATSAPP_SUPORTE, MARCA } from "@/lib/marca";

/*
 * Página inicial pública: primeiro contato de quem acessa o site.
 * Quem já está logado é mandado para o dashboard pelo proxy.
 */

export const metadata: Metadata = {
  title: `${MARCA.nome} | ${MARCA.slogan}`,
  description:
    "Agenda, clientes, profissionais e financeiro da sua barbearia em um só lugar. Teste grátis por 7 dias.",
};

const vantagens = [
  {
    icone: "📅",
    titulo: "Agenda organizada",
    descricao: "Gerencie horários e atendimentos em um único lugar.",
  },
  {
    icone: "👥",
    titulo: "Clientes organizados",
    descricao: "Mantenha os dados e o histórico dos seus clientes.",
  },
  {
    icone: "📊",
    titulo: "Controle financeiro",
    descricao: "Acompanhe os resultados e tenha mais controle do negócio.",
  },
  {
    icone: "💈",
    titulo: "Gestão de profissionais",
    descricao: "Organize sua equipe e os serviços oferecidos.",
  },
];

const passos = [
  {
    numero: "01",
    titulo: "Crie sua conta",
    descricao: "Cadastre seus dados e os da sua barbearia em poucos minutos.",
  },
  {
    numero: "02",
    titulo: `Teste por ${DIAS_TESTE_GRATIS} dias`,
    descricao: "Use todos os recursos durante o período gratuito.",
  },
  {
    numero: "03",
    titulo: "Escolha seu plano",
    descricao: "Pague pelo Pix e continue usando sem interrupção.",
  },
];

const beneficiosTeste = [
  "Acesso completo a todos os recursos",
  "Sem cartão de crédito e sem pagamento",
  "Seus dados ficam guardados ao contratar um plano",
  "Contrate quando quiser, mesmo antes de o teste acabar",
];

const perguntas = [
  {
    pergunta: `Como funcionam os ${DIAS_TESTE_GRATIS} dias grátis?`,
    resposta: `Ao criar a conta e cadastrar sua barbearia, você tem ${DIAS_TESTE_GRATIS} dias de acesso completo ao ${MARCA.nome}, sem pagar nada.`,
  },
  {
    pergunta: "Preciso cadastrar um cartão para testar?",
    resposta: "Não. O teste grátis não pede cartão de crédito nem qualquer pagamento.",
  },
  {
    pergunta: `O que acontece depois dos ${DIAS_TESTE_GRATIS} dias?`,
    resposta:
      "Ao terminar o teste, o painel fica bloqueado até a contratação de um plano. Seus dados continuam guardados e voltam a aparecer assim que o plano for liberado.",
  },
  {
    pergunta: "Como faço o pagamento?",
    resposta:
      "Escolha o plano, crie sua conta, cadastre sua barbearia e pague pelo Pix (QR Code ou copia e cola). Depois envie o comprovante pelo WhatsApp. Após a conferência, o acesso é liberado por mais 1 mês.",
  },
  {
    pergunta: "Tem fidelidade? Posso cancelar?",
    resposta:
      "Não tem fidelidade nem cobrança automática: você paga mês a mês e pode parar quando quiser. A primeira contratação pode ser cancelada em até 7 dias após o pagamento, com devolução integral.",
  },
  {
    pergunta: "Posso trocar de plano depois?",
    resposta:
      "Sim. Basta pagar o novo plano e avisar pelo WhatsApp; a troca vale a partir da próxima mensalidade.",
  },
  {
    pergunta: `O ${MARCA.nome} funciona no celular?`,
    resposta: "Sim. A interface foi desenvolvida para ser utilizada em computadores e dispositivos móveis.",
  },
];

function Titulo({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="mb-12 text-center">
      <p className="mb-3 text-[11px] uppercase tracking-widest text-zinc-500">{etiqueta}</p>
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{children}</h2>
    </div>
  );
}

export default function Inicio() {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-zinc-950 text-white">
      {/* CABEÇALHO */}

      <header className="sticky top-0 z-20 border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo />

          <nav className="hidden items-center gap-7 md:flex">
            {[
              ["Recursos", "#recursos"],
              ["Como funciona", "#como-funciona"],
              ["Teste grátis", "#teste-gratis"],
              ["Planos", "#planos"],
              ["Dúvidas", "#perguntas"],
            ].map(([nome, link]) => (
              <a key={link} href={link} className="text-sm text-zinc-400 transition hover:text-white">
                {nome}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
            >
              Entrar
            </Link>

            <Link
              href="/cadastro"
              className="hidden rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:block"
            >
              Testar grátis
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* APRESENTAÇÃO */}

        <section className="relative">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[600px] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.07),transparent_65%)]"
          />

          <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-20 text-center sm:px-8 sm:pt-28">
            <div className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-zinc-700 bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {DIAS_TESTE_GRATIS} dias grátis para conhecer o sistema
            </div>

            <h1 className="mx-auto max-w-4xl text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-7xl">
              Sua barbearia merece
              <span className="block text-zinc-400">uma gestão melhor.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-zinc-400 sm:text-lg">
              Menos tempo organizando horários e mais tempo cuidando do seu negócio. Uma plataforma
              que reúne agenda, clientes, profissionais, financeiro e muito mais.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/cadastro"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-white px-8 py-4 text-sm font-semibold text-black transition hover:bg-zinc-200 sm:w-auto"
              >
                Começar teste grátis
                <IconeSeta />
              </Link>

              <a
                href="#planos"
                className="flex w-full items-center justify-center rounded-lg border border-zinc-700 px-8 py-4 text-sm font-semibold text-white transition hover:bg-zinc-900 sm:w-auto"
              >
                Ver planos
              </a>
            </div>

            <p className="mt-6 text-xs text-zinc-500">Sem cartão de crédito. Sem compromisso.</p>
          </div>
        </section>

        {/* RECURSOS */}

        <section id="recursos" className="scroll-mt-20 border-y border-zinc-800 bg-zinc-900/30 py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <Titulo etiqueta="Tudo em um só lugar">
              Mais organização.
              <span className="block text-zinc-500">Menos complicação.</span>
            </Titulo>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {vantagens.map((vantagem) => (
                <div
                  key={vantagem.titulo}
                  className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6 transition hover:border-zinc-700"
                >
                  <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 text-2xl">
                    {vantagem.icone}
                  </div>
                  <h3 className="mb-2 text-lg font-semibold">{vantagem.titulo}</h3>
                  <p className="text-sm leading-7 text-zinc-400">{vantagem.descricao}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* COMO FUNCIONA */}

        <section id="como-funciona" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20 sm:px-8">
          <Titulo etiqueta="Simples e rápido">Como funciona?</Titulo>

          <div className="grid gap-4 md:grid-cols-3">
            {passos.map((passo) => (
              <div key={passo.numero} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-7">
                <span className="text-4xl font-bold text-zinc-600">{passo.numero}</span>
                <h3 className="mt-6 text-xl font-semibold">{passo.titulo}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-400">{passo.descricao}</p>
              </div>
            ))}
          </div>
        </section>

        {/* TESTE GRÁTIS */}

        <section id="teste-gratis" className="scroll-mt-20 border-y border-zinc-800 bg-zinc-900/30 py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-[11px] uppercase tracking-widest text-zinc-500">Teste grátis</p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Experimente por {DIAS_TESTE_GRATIS} dias, sem pagar nada.
              </h2>
              <p className="mt-5 max-w-xl leading-7 text-zinc-400">
                Crie sua conta, cadastre sua barbearia e use o {MARCA.nome} à vontade. Quando o
                teste terminar, escolha o plano que faz mais sentido para você e continue de onde
                parou.
              </p>

              <Link
                href="/cadastro"
                className="mt-8 inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                Começar teste grátis
                <IconeSeta />
              </Link>
            </div>

            <ul className="space-y-3">
              {beneficiosTeste.map((beneficio) => (
                <li
                  key={beneficio}
                  className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-200"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-black">
                    <IconeCheck />
                  </span>
                  {beneficio}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* PLANOS */}

        <section id="planos" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-24 sm:px-8">
          <Titulo etiqueta="Nossos planos">Escolha o plano ideal.</Titulo>

          <p className="mx-auto -mt-6 mb-14 max-w-xl text-center leading-7 text-zinc-400">
            Escolha um plano, crie sua conta e faça o pagamento pelo Pix. Todos os planos são mensais,
            por barbearia.
          </p>

          <div className="grid gap-8 md:grid-cols-3 md:gap-5 lg:gap-6">
            {PLANOS_SISTEMA.map((plano) => (
              <CartaoPlano
                key={plano.id}
                plano={plano}
                href={`/cadastro?plano=${plano.id}`}
                textoBotao={`Escolher ${plano.nome}`}
                variante={plano.destaque ? "destaque" : "normal"}
              />
            ))}
          </div>

          <p className="mt-10 text-center text-sm text-zinc-500">
            Prefere conhecer antes?{" "}
            <Link href="/cadastro" className="font-semibold text-white hover:underline">
              Comece pelo teste grátis de {DIAS_TESTE_GRATIS} dias
            </Link>
            .
          </p>
        </section>

        {/* PERGUNTAS FREQUENTES */}

        <section id="perguntas" className="scroll-mt-20 border-t border-zinc-800 bg-zinc-900/30 py-24">
          <div className="mx-auto max-w-3xl px-5 sm:px-8">
            <Titulo etiqueta="Perguntas frequentes">Ficou alguma dúvida?</Titulo>

            <div className="space-y-3">
              {perguntas.map((item) => (
                <details
                  key={item.pergunta}
                  className="group rounded-xl border border-zinc-800 bg-zinc-900 p-5 open:border-zinc-600"
                >
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                    {item.pergunta}
                    <span className="text-xl text-zinc-400 transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-4 border-t border-zinc-800 pt-4 text-sm leading-7 text-zinc-400">
                    {item.resposta}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CHAMADA FINAL */}

        <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 px-6 py-16 text-center sm:px-12">
            <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">
              O próximo nível da sua barbearia começa aqui.
            </h2>
            <p className="mx-auto mt-6 max-w-xl leading-7 text-zinc-400">
              Crie sua conta e teste o {MARCA.nome} por {DIAS_TESTE_GRATIS} dias, sem pagar nada.
            </p>

            <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/cadastro"
                className="flex items-center justify-center gap-2 rounded-lg bg-white px-8 py-4 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                Começar teste grátis
                <IconeSeta />
              </Link>
              <a
                href="#planos"
                className="rounded-lg border border-zinc-700 px-8 py-4 text-sm font-semibold text-white transition hover:bg-zinc-800"
              >
                Ver planos
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* RODAPÉ */}

      <footer className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-5 py-8 text-center sm:px-8 md:flex-row md:text-left">
          <Logo />
          <p className="text-xs text-zinc-500">
            © {new Date().getFullYear()} {MARCA.nome}. Todos os direitos reservados.
          </p>
          <nav className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-zinc-400">
            <Link href="/termos" className="transition hover:text-white">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="transition hover:text-white">
              Privacidade
            </Link>
            <Link href="/reembolso" className="transition hover:text-white">
              Reembolso
            </Link>
            <a
              href={LINK_WHATSAPP_SUPORTE}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-white"
            >
              Fale conosco
            </a>
            <Link href="/login" className="transition hover:text-white">
              Acessar sistema
            </Link>
            <LinkPreferenciasCookies className="transition hover:text-white" />
          </nav>
        </div>
      </footer>
    </div>
  );
}
