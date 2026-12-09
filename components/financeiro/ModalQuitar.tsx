"use client";

import { useState } from "react";
import { dataLocalISO, lerValorEmReais, valorParaCampo } from "@/lib/financeiro";
import { formatarMoeda } from "@/lib/formatadores";
import { BotoesRodape, CampoValor, EscolherForma, JanelaModal, MensagemErro } from "./Comuns";
import { CLASSE_CAMPO, CLASSE_ROTULO } from "./tipos";

export type DadosQuitacao = { valor: number; forma: string; data: string };

type Props = {
  tipo: "pagar" | "receber";
  descricao: string;
  valor: number;
  onConfirmar: (dados: DadosQuitacao) => Promise<string | null>; // retorna mensagem de erro ou null
  onFechar: () => void;
};

/** Pagar uma conta ou receber um fiado: confirma valor, forma e data. */
export default function ModalQuitar({ tipo, descricao, valor: valorInicial, onConfirmar, onFechar }: Props) {
  const [valor, setValor] = useState(valorParaCampo(valorInicial));
  const [forma, setForma] = useState("pix");
  const [data, setData] = useState(dataLocalISO());
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function confirmar(e: React.FormEvent) {
    e.preventDefault();
    const numero = lerValorEmReais(valor);
    if (!numero) {
      setErro("Digite um valor maior que zero.");
      return;
    }

    setSalvando(true);
    const mensagem = await onConfirmar({ valor: numero, forma, data: data || dataLocalISO() });
    setSalvando(false);

    if (mensagem) setErro(mensagem);
  }

  const numero = lerValorEmReais(valor) ?? 0;

  return (
    <JanelaModal
      titulo={tipo === "pagar" ? "Pagar conta" : "Receber pagamento"}
      subtitulo={descricao}
      onFechar={() => !salvando && onFechar()}
      largura="max-w-md"
    >
      <form onSubmit={confirmar} className="space-y-5">
        <CampoValor valor={valor} onChange={setValor} rotulo={tipo === "pagar" ? "Valor pago" : "Valor recebido"} />
        <EscolherForma valor={forma} onChange={setForma} rotulo={tipo === "pagar" ? "Pago com" : "Recebido com"} />
        <div>
          <label className={CLASSE_ROTULO}>Data</label>
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} className={CLASSE_CAMPO} />
        </div>
        <MensagemErro texto={erro} />
        <BotoesRodape
          salvando={salvando}
          textoSalvar={`${tipo === "pagar" ? "Pagar" : "Receber"} ${formatarMoeda(numero)}`}
          onCancelar={onFechar}
        />
      </form>
    </JanelaModal>
  );
}
