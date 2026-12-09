"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { dataLocalISO, dataParaTimestamp, lerValorEmReais, valorParaCampo } from "@/lib/financeiro";
import { Alternar, BotoesRodape, CampoValor, EscolherForma, JanelaModal, MensagemErro } from "./Comuns";
import { CLASSE_CAMPO, CLASSE_ROTULO, type Entrada, type Opcao } from "./tipos";

type Props = {
  barbeariaId: string;
  entrada?: Entrada | null; // presente = editar
  clientes: Opcao[];
  profissionais: Opcao[];
  onSalvo: () => void;
  onFechar: () => void;
};

/** Lançar ou editar uma entrada (recebimento). */
export default function ModalEntrada({ barbeariaId, entrada, clientes, profissionais, onSalvo, onFechar }: Props) {
  const editando = Boolean(entrada);

  const [valor, setValor] = useState(entrada ? valorParaCampo(Number(entrada.valor)) : "");
  const [forma, setForma] = useState(entrada?.forma_pagamento ?? "pix");
  const [situacao, setSituacao] = useState<"pago" | "pendente">(
    entrada?.status === "pendente" ? "pendente" : "pago"
  );
  const [data, setData] = useState(entrada ? dataLocalISO(new Date(entrada.data_pagamento)) : dataLocalISO());
  const [clienteId, setClienteId] = useState(entrada?.cliente_id ?? "");
  const [profissionalId, setProfissionalId] = useState(entrada?.profissional_id ?? "");
  const [descricao, setDescricao] = useState(entrada?.descricao ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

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

    setSalvando(true);

    const dados = {
      valor: numero,
      forma_pagamento: forma,
      status: entrada?.status === "cancelado" ? "cancelado" : situacao,
      data_pagamento: dataParaTimestamp(data),
      cliente_id: clienteId || null,
      profissional_id: profissionalId || null,
      descricao: descricao.trim() || null,
    };

    const supabase = createClient();
    const { error } = editando
      ? await supabase.from("pagamentos").update(dados).eq("id", entrada!.id).eq("barbearia_id", barbeariaId)
      : await supabase.from("pagamentos").insert({ ...dados, barbearia_id: barbeariaId });

    setSalvando(false);

    if (error) {
      console.error("Erro ao salvar entrada:", error);
      setErro("Não foi possível salvar. Tente novamente.");
      return;
    }

    onSalvo();
  }

  return (
    <JanelaModal
      titulo={editando ? "Editar entrada" : "Nova entrada"}
      subtitulo={editando ? undefined : "Dinheiro que entrou na barbearia (venda de produto, serviço extra...)"}
      onFechar={() => !salvando && onFechar()}
    >
      <form onSubmit={salvar} className="space-y-5">
        <Alternar
          valor={situacao}
          onChange={setSituacao}
          opcoes={[
            { value: "pago", label: "Já recebi" },
            { value: "pendente", label: "Vou receber (fiado)" },
          ]}
        />

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <CampoValor valor={valor} onChange={setValor} autoFocus={!editando} />
          <div>
            <label className={CLASSE_ROTULO}>Data</label>
            <input type="date" value={data} onChange={(e) => setData(e.target.value)} className={CLASSE_CAMPO} />
          </div>
        </div>

        {situacao === "pago" && <EscolherForma valor={forma} onChange={setForma} />}

        <div>
          <label className={CLASSE_ROTULO}>Descrição</label>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder="Ex.: Pomada modeladora"
            className={CLASSE_CAMPO}
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={CLASSE_ROTULO}>Cliente</label>
            <select value={clienteId} onChange={(e) => setClienteId(e.target.value)} className={CLASSE_CAMPO}>
              <option value="">Não informado</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={CLASSE_ROTULO}>Profissional</label>
            <select
              value={profissionalId}
              onChange={(e) => setProfissionalId(e.target.value)}
              className={CLASSE_CAMPO}
            >
              <option value="">Não informado</option>
              {profissionais.map((profissional) => (
                <option key={profissional.id} value={profissional.id}>
                  {profissional.nome}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-xs text-zinc-600">Conta na comissão do profissional.</p>
          </div>
        </div>

        <MensagemErro texto={erro} />
        <BotoesRodape
          salvando={salvando}
          textoSalvar={editando ? "Salvar alterações" : "Lançar entrada"}
          onCancelar={onFechar}
        />
      </form>
    </JanelaModal>
  );
}
