"use client";

import type { ReactNode } from "react";
import { FORMAS_PAGAMENTO } from "@/lib/financeiro";
import { CLASSE_ROTULO } from "./tipos";

/** Janela (modal) padrão do financeiro. */
export function JanelaModal({
  titulo,
  subtitulo,
  onFechar,
  children,
  largura = "max-w-lg",
}: {
  titulo: string;
  subtitulo?: string;
  onFechar: () => void;
  children: ReactNode;
  largura?: string;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div
        className={`max-h-[92vh] w-full ${largura} overflow-y-auto rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl`}
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-zinc-800 bg-zinc-900 px-6 py-5">
          <div className="min-w-0">
            <h2 className="text-lg font-bold">{titulo}</h2>
            {subtitulo && <p className="mt-1 truncate text-sm text-zinc-500">{subtitulo}</p>}
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-800 hover:text-white"
          >
            ✕
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

/** Botões para escolher a forma de pagamento. */
export function EscolherForma({
  valor,
  onChange,
  rotulo = "Forma de pagamento",
}: {
  valor: string;
  onChange: (forma: string) => void;
  rotulo?: string;
}) {
  return (
    <div>
      <label className={CLASSE_ROTULO}>{rotulo}</label>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {FORMAS_PAGAMENTO.map((forma) => (
          <button
            key={forma.value}
            type="button"
            onClick={() => onChange(forma.value)}
            className={`rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
              valor === forma.value
                ? "border-white bg-white text-black"
                : "border-zinc-800 text-zinc-300 hover:bg-zinc-800"
            }`}
          >
            {forma.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Campo de valor em reais. */
export function CampoValor({
  valor,
  onChange,
  rotulo = "Valor",
  autoFocus,
}: {
  valor: string;
  onChange: (valor: string) => void;
  rotulo?: string;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <label className={CLASSE_ROTULO}>{rotulo}</label>
      <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-950 focus-within:border-zinc-600">
        <span className="pl-4 text-sm text-zinc-500">R$</span>
        <input
          type="text"
          inputMode="decimal"
          autoFocus={autoFocus}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0,00"
          className="w-full bg-transparent px-3 py-3 text-base font-semibold outline-none placeholder:text-zinc-600"
        />
      </div>
    </div>
  );
}

/** Dois botões lado a lado (ex.: Já paguei / Vou pagar). */
export function Alternar<T extends string>({
  valor,
  opcoes,
  onChange,
}: {
  valor: T;
  opcoes: { value: T; label: string }[];
  onChange: (valor: T) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
      {opcoes.map((opcao) => (
        <button
          key={opcao.value}
          type="button"
          onClick={() => onChange(opcao.value)}
          className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
            valor === opcao.value ? "bg-white text-black" : "text-zinc-400 hover:text-white"
          }`}
        >
          {opcao.label}
        </button>
      ))}
    </div>
  );
}

export function MensagemErro({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-center text-sm text-red-300">
      {texto}
    </div>
  );
}

export function BotoesRodape({
  salvando,
  textoSalvar,
  onCancelar,
}: {
  salvando: boolean;
  textoSalvar: string;
  onCancelar: () => void;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
      <button
        type="button"
        onClick={onCancelar}
        disabled={salvando}
        className="rounded-xl border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
      >
        Cancelar
      </button>
      <button
        type="submit"
        disabled={salvando}
        className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {salvando ? "Salvando..." : textoSalvar}
      </button>
    </div>
  );
}
