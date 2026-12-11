"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  CATEGORIAS_DESPESA,
  CATEGORIAS_DO_PROFISSIONAL,
  dataLocalISO,
  dataParaTimestamp,
  lerValorEmReais,
  nomeCategoria,
  valorParaCampo,
} from "@/lib/financeiro";
import { Alternar, BotoesRodape, CampoValor, EscolherForma, JanelaModal, MensagemErro } from "./Comuns";
import { CLASSE_CAMPO, CLASSE_ROTULO, type Opcao, type Saida } from "./tipos";

/** Valores para abrir o formulário já preenchido (ex.: "Pagar comissão"). */
export type SaidaPreenchida = {
  categoria?: string;
  profissionalId?: string;
  valor?: number;
  descricao?: string;
  situacao?: "pago" | "pendente";
};

type Props = {
  barbeariaId: string;
  saida?: Saida | null; // presente = editar
  preenchida?: SaidaPreenchida;
  profissionais: Opcao[];
  /** Plano Básico: só saídas já pagas (sem contas a pagar e sem repetir todo mês). */
  permiteContasAPagar?: boolean;
  onSalvo: () => void;
  onFechar: () => void;
};

/** Lançar ou editar uma saída: despesa paga ou conta a pagar. */
export default function ModalSaida({
  barbeariaId,
  saida,
  preenchida,
  profissionais,
  permiteContasAPagar = true,
  onSalvo,
  onFechar,
}: Props) {
  const editando = Boolean(saida);

  const [situacao, setSituacao] = useState<"pago" | "pendente">(
    saida
      ? saida.status === "pendente"
        ? "pendente"
        : "pago"
      : permiteContasAPagar
        ? (preenchida?.situacao ?? "pago")
        : "pago"
  );
  const [descricao, setDescricao] = useState(saida?.descricao ?? preenchida?.descricao ?? "");
  const [categoria, setCategoria] = useState(saida?.categoria ?? preenchida?.categoria ?? "outros");
  const [valor, setValor] = useState(
    saida ? valorParaCampo(Number(saida.valor)) : preenchida?.valor ? valorParaCampo(preenchida.valor) : ""
  );
  const [data, setData] = useState(() => {
    if (!saida) return dataLocalISO();
    return saida.status === "pago" && saida.data_pagamento
      ? dataLocalISO(new Date(saida.data_pagamento))
      : saida.data_vencimento;
  });
  const [forma, setForma] = useState(saida?.forma_pagamento ?? "pix");
  const [profissionalId, setProfissionalId] = useState(saida?.profissional_id ?? preenchida?.profissionalId ?? "");
  const [recorrente, setRecorrente] = useState(saida?.recorrente ?? false);
  const [observacao, setObservacao] = useState(saida?.observacao ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const pedeProfissional = CATEGORIAS_DO_PROFISSIONAL.includes(categoria);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");

    const numero = lerValorEmReais(valor);
    if (!numero) {
      setErro("Digite um valor maior que zero.");
      return;
    }
    if (!data) {
      setErro("Informe a data.");
      return;
    }
    if (pedeProfissional && !profissionalId) {
      setErro("Escolha o profissional.");
      return;
    }

    const textoDescricao =
      descricao.trim() ||
      (pedeProfissional
        ? `${nomeCategoria(categoria)} — ${profissionais.find((p) => p.id === profissionalId)?.nome ?? ""}`
        : nomeCategoria(categoria));

    setSalvando(true);

    const pago = situacao === "pago";
    const dados = {
      descricao: textoDescricao,
      categoria,
      valor: numero,
      status: saida?.status === "cancelado" ? "cancelado" : situacao,
      forma_pagamento: pago ? forma : null,
      // Paga: a data é a do pagamento. A pagar: a data é o vencimento.
      data_pagamento: pago ? dataParaTimestamp(data) : null,
      data_vencimento: pago && saida ? saida.data_vencimento : data,
      profissional_id: pedeProfissional ? profissionalId : null,
      recorrente: permiteContasAPagar ? recorrente : false,
      observacao: observacao.trim() || null,
    };

    const supabase = createClient();
    const { error } = editando
      ? await supabase.from("despesas").update(dados).eq("id", saida!.id).eq("barbearia_id", barbeariaId)
      : await supabase.from("despesas").insert({ ...dados, barbearia_id: barbeariaId });

    setSalvando(false);

    if (error) {
      console.error("Erro ao salvar saída:", error);
      setErro(
        error.code === "42P01" || error.code === "PGRST205"
          ? "Falta rodar o script supabase/financeiro_completo.sql no Supabase."
          : "Não foi possível salvar. Tente novamente."
      );
      return;
    }

    onSalvo();
  }

  return (
    <JanelaModal
      titulo={editando ? "Editar saída" : situacao === "pendente" ? "Nova conta a pagar" : "Nova saída"}
      subtitulo={editando ? undefined : "Dinheiro que saiu ou vai sair da barbearia"}
      onFechar={() => !salvando && onFechar()}
    >
      <form onSubmit={salvar} className="space-y-5">
        {(permiteContasAPagar || situacao === "pendente") && (
          <Alternar
            valor={situacao}
            onChange={setSituacao}
            opcoes={[
              { value: "pago", label: "Já paguei" },
              { value: "pendente", label: "Vou pagar" },
            ]}
          />
        )}

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={CLASSE_ROTULO}>Categoria</label>
            <select value={categoria} onChange={(e) => setCategoria(e.target.value)} className={CLASSE_CAMPO}>
              {CATEGORIAS_DESPESA.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>
          <CampoValor valor={valor} onChange={setValor} autoFocus={!editando && !preenchida?.valor} />
        </div>

        {pedeProfissional && (
          <div>
            <label className={CLASSE_ROTULO}>Profissional</label>
            <select
              value={profissionalId}
              onChange={(e) => setProfissionalId(e.target.value)}
              className={CLASSE_CAMPO}
            >
              <option value="">Escolha...</option>
              {profissionais.map((profissional) => (
                <option key={profissional.id} value={profissional.id}>
                  {profissional.nome}
                </option>
              ))}
            </select>
            {categoria === "vale" && (
              <p className="mt-1.5 text-xs text-zinc-500">O vale é descontado da comissão a pagar.</p>
            )}
          </div>
        )}

        <div>
          <label className={CLASSE_ROTULO}>Descrição</label>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder={pedeProfissional ? "Opcional" : "Ex.: Conta de luz"}
            className={CLASSE_CAMPO}
          />
        </div>

        <div>
          <label className={CLASSE_ROTULO}>{situacao === "pago" ? "Data do pagamento" : "Vencimento"}</label>
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} className={CLASSE_CAMPO} />
        </div>

        {situacao === "pago" && <EscolherForma valor={forma} onChange={setForma} rotulo="Pago com" />}

        {permiteContasAPagar && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
          <input
            type="checkbox"
            checked={recorrente}
            onChange={(e) => setRecorrente(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-white"
          />
          <span>
            <span className="block text-sm font-medium">Repetir todo mês</span>
            <span className="mt-0.5 block text-xs text-zinc-500">
              Para contas fixas (aluguel, internet...). Ao pagar, a do mês seguinte entra sozinha em Contas a
              pagar.
            </span>
          </span>
        </label>
        )}

        <div>
          <label className={CLASSE_ROTULO}>Observação</label>
          <input
            value={observacao}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Opcional"
            className={CLASSE_CAMPO}
          />
        </div>

        <MensagemErro texto={erro} />
        <BotoesRodape
          salvando={salvando}
          textoSalvar={editando ? "Salvar alterações" : situacao === "pago" ? "Lançar saída" : "Adicionar conta"}
          onCancelar={onFechar}
        />
      </form>
    </JanelaModal>
  );
}
