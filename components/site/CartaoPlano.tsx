import Link from "next/link";
import { formatarMoeda } from "@/lib/formatadores";
import type { PlanoSistema } from "@/lib/planos-sistema";
import { IconeCheck, IconeSeta } from "./Icones";

type Props = {
  plano: PlanoSistema;
  href: string;
  textoBotao: string;
  /**
   * normal | destaque ("mais escolhido") | selecionado (plano que a pessoa
   * clicou antes de criar a conta).
   */
  variante?: "normal" | "destaque" | "selecionado";
};

export default function CartaoPlano({ plano, href, textoBotao, variante = "normal" }: Props) {
  const selecionado = variante === "selecionado";
  const realce = variante !== "normal";
  const etiqueta = selecionado ? "✓ SEU PLANO ESCOLHIDO" : realce ? "★ MAIS ESCOLHIDO" : null;

  return (
    <article
      className={`relative flex h-full flex-col rounded-2xl border p-6 transition sm:p-8 ${
        selecionado
          ? "border-white bg-zinc-900 shadow-2xl shadow-white/5"
          : realce
            ? "border-zinc-500 bg-zinc-900"
            : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
      }`}
    >
      {etiqueta && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white px-4 py-1.5 text-[11px] font-bold tracking-wide text-black">
          {etiqueta}
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-xl font-bold text-white">{plano.nome}</h3>
        <p className="mt-2 min-h-12 text-sm leading-relaxed text-zinc-400">{plano.descricao}</p>
      </div>

      <div className="mb-6">
        <span className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
          {formatarMoeda(plano.valor)}
        </span>
        <p className="mt-2 text-sm text-zinc-500">Por mês, por barbearia</p>
      </div>

      <Link
        href={href}
        className={`mb-8 flex w-full items-center justify-center gap-2 rounded-lg px-5 py-3.5 text-sm font-semibold transition ${
          realce
            ? "bg-white text-black hover:bg-zinc-200"
            : "border border-zinc-700 text-white hover:bg-zinc-800"
        }`}
      >
        {textoBotao}
        <IconeSeta />
      </Link>

      <div className="mb-6 h-px bg-zinc-800" />

      <p className="mb-5 text-sm font-semibold text-white">O que está incluso:</p>

      <ul className="flex flex-1 flex-col gap-3.5">
        {plano.recursos.map((recurso) => (
          <li key={recurso} className="flex items-start gap-3 text-sm text-zinc-300">
            <span className="mt-0.5 shrink-0 text-white">
              <IconeCheck />
            </span>
            <span className="leading-relaxed">{recurso}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
