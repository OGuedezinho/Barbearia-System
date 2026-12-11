import Link from "next/link";
import Logo from "./Logo";
import { MARCA } from "@/lib/marca";

type Props = {
  titulo: string;
  atualizadoEm: string;
  children: React.ReactNode;
};

/** Layout das páginas de Termos de uso e Política de privacidade. */
export default function PaginaLegal({ titulo, atualizadoEm, children }: Props) {
  return (
    <div className="min-h-screen w-full bg-zinc-950 text-white">
      <header className="border-b border-zinc-800">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Logo />
          <Link href="/" className="text-sm text-zinc-400 transition hover:text-white">
            ← Voltar ao início
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{titulo}</h1>
        <p className="mt-3 text-sm text-zinc-500">Última atualização: {atualizadoEm}</p>

        <div className="mt-10 space-y-8 text-sm leading-7 text-zinc-300 [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:text-white [&_li]:ml-5 [&_ul>li]:list-disc [&_ul]:space-y-1.5 [&_a]:text-white [&_a]:underline">
          {children}
        </div>
      </main>

      <footer className="border-t border-zinc-800">
        <div className="mx-auto flex max-w-4xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-zinc-500 sm:flex-row sm:px-8">
          <p>
            © {new Date().getFullYear()} {MARCA.nome}
          </p>
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2">
            <Link href="/termos" className="hover:text-white">
              Termos de uso
            </Link>
            <Link href="/privacidade" className="hover:text-white">
              Política de privacidade
            </Link>
            <Link href="/reembolso" className="hover:text-white">
              Reembolso
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
