import Link from "next/link";
import { MARCA } from "@/lib/marca";

/** Símbolo da marca: "b" com corte de navalha. Mesmo desenho de app/icon.svg. */
export function SimboloMarca({ tamanho = 44 }: { tamanho?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      width={tamanho}
      height={tamanho}
      className="shrink-0"
    >
      <rect width="64" height="64" rx="16" fill="#ffffff" />
      <rect x="15" y="11" width="9" height="42" rx="4.5" fill="#09090b" />
      <circle cx="30.5" cy="37.5" r="11" fill="none" stroke="#09090b" strokeWidth="9" />
      <path d="M27.5 57 L50 30" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-3" aria-label={`${MARCA.nome} - Início`}>
      <SimboloMarca />

      <div>
        <p className="text-lg font-bold leading-tight tracking-tight text-white">{MARCA.nome}</p>
        <p className="text-[10px] uppercase tracking-widest text-zinc-500">{MARCA.slogan}</p>
      </div>
    </Link>
  );
}
