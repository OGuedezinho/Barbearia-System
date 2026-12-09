"use client";

import { useState } from "react";
import { formatarMoeda } from "@/lib/formatadores";
import { FORMAS_PAGAMENTO, FORMAS_PAGAMENTO_RAPIDAS, lerValorEmReais } from "@/lib/financeiro";

export type ProfissionalAgenda = { id: string; nome: string };

export type DadosFechamento = {
  valor: number | null; // null = atendimento pelo plano (nada a cobrar)
  formaPagamento: string | null;
  profissionalId: string | null;
};

type Props = {
  clienteNome: string;
  valorSugerido: number;
  pagoPeloPlano: boolean;
  profissionais: ProfissionalAgenda[];
  profissionalInicial: string | null;
  salvando: boolean;
  erro: string;
  onConfirmar: (dados: DadosFechamento) => void;
  onFechar: () => void;
};

/**
 * Fechamento do atendimento: ao concluir, o barbeiro confirma valor e forma de pagamento,
 * e o lançamento no financeiro é feito automaticamente (trigger no banco).
 */
export default function ModalFecharAtendimento({
  clienteNome,
  valorSugerido,
  pagoPeloPlano,
  profissionais,
  profissionalInicial,
  salvando,
  erro,
  onConfirmar,
  onFechar,
}: Props) {
  const [valor, setValor] = useState(valorSugerido.toFixed(2).replace(".", ","));
  const [forma, setForma] = useState("pix");
  const [mostrarOutras, setMostrarOutras] = useState(false);
  const [profissionalId, setProfissionalId] = useState(profissionalInicial ?? "");
  const [erroLocal, setErroLocal] = useState("");

  function confirmar() {
    setErroLocal("");

    if (pagoPeloPlano) {
      onConfirmar({ valor: null, formaPagamento: null, profissionalId: profissionalId || null });
      return;
    }

    const numero = lerValorEmReais(valor);

    if (numero === null) {
      setErroLocal("Digite um valor válido.");
      return;
    }

    onConfirmar({ valor: numero, formaPagamento: forma, profissionalId: profissionalId || null });
  }

  const formasVisiveis = mostrarOutras ? FORMAS_PAGAMENTO : FORMAS_PAGAMENTO_RAPIDAS;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        <div className="border-b border-zinc-800 p-5">
          <h3 className="text-lg font-semibold">Fechar atendimento</h3>
          <p className="mt-1 truncate text-xs text-zinc-500">{clienteNome || "Cliente"}</p>
        </div>

        <div className="space-y-5 p-5">
          {pagoPeloPlano ? (
            <div className="rounded-xl border border-emerald-900 bg-emerald-950/30 p-4 text-sm">
              <p className="font-semibold text-emerald-300">Atendimento pelo plano</p>
              <p className="mt-1 text-zinc-400">
                Nada a cobrar agora: o cliente já paga pelo plano de cortes.
              </p>
            </div>
          ) : (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">Valor recebido</label>
                <div className="flex items-center rounded-lg border border-zinc-700 bg-zinc-800 focus-within:border-white">
                  <span className="pl-4 text-zinc-400">R$</span>
                  <input
                    inputMode="decimal"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    className="w-full bg-transparent px-3 py-3 text-lg font-semibold outline-none"
                  />
                </div>
                {lerValorEmReais(valor) !== valorSugerido && (
                  <button
                    type="button"
                    onClick={() => setValor(valorSugerido.toFixed(2).replace(".", ","))}
                    className="mt-1.5 text-xs text-zinc-500 hover:text-white"
                  >
                    Voltar ao valor dos serviços ({formatarMoeda(valorSugerido)})
                  </button>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">Forma de pagamento</label>
                <div className="grid grid-cols-3 gap-2">
                  {formasVisiveis.map((opcao) => (
                    <button
                      key={opcao.value}
                      type="button"
                      onClick={() => setForma(opcao.value)}
                      className={`rounded-lg border px-2 py-3 text-sm font-semibold transition ${
                        forma === opcao.value
                          ? "border-white bg-white text-black"
                          : "border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                      }`}
                    >
                      {opcao.label}
                    </button>
                  ))}
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  {!mostrarOutras ? (
                    <button
                      type="button"
                      onClick={() => setMostrarOutras(true)}
                      className="text-xs text-zinc-500 hover:text-white"
                    >
                      Outras formas
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setForma(forma === "fiado" ? "pix" : "fiado")}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                      forma === "fiado"
                        ? "border-yellow-500 bg-yellow-500 text-black"
                        : "border-zinc-700 text-zinc-400 hover:bg-zinc-800"
                    }`}
                  >
                    Fiado (paga depois)
                  </button>
                </div>
                {forma === "fiado" && (
                  <p className="mt-2 text-xs text-yellow-400">
                    Fica em Financeiro → A receber até o cliente pagar.
                  </p>
                )}
              </div>
            </>
          )}

          {profissionais.length > 0 && (
            <div>
              <label className="mb-2 block text-sm font-medium">Profissional</label>
              <select
                value={profissionalId}
                onChange={(e) => setProfissionalId(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-3 outline-none focus:border-white"
              >
                <option value="">Não informado</option>
                {profissionais.map((profissional) => (
                  <option key={profissional.id} value={profissional.id}>
                    {profissional.nome}
                  </option>
                ))}
              </select>
            </div>
          )}

          {(erroLocal || erro) && (
            <div className="rounded-lg border border-red-900 bg-red-950/40 p-3 text-center text-sm text-red-300">
              {erroLocal || erro}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onFechar}
              className="rounded-lg border border-zinc-700 px-4 py-3 text-sm text-zinc-300 transition hover:bg-zinc-800"
            >
              Voltar
            </button>
            <button
              type="button"
              onClick={confirmar}
              disabled={salvando}
              className="flex-1 rounded-lg bg-white py-3 font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
            >
              {salvando
                ? "Salvando..."
                : pagoPeloPlano
                  ? "Concluir atendimento"
                  : forma === "fiado"
                    ? `Concluir como fiado (${formatarMoeda(lerValorEmReais(valor) ?? 0)})`
                    : `Receber ${formatarMoeda(lerValorEmReais(valor) ?? 0)}`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
