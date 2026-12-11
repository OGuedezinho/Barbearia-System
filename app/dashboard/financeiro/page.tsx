"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { getBarbeariaDoUsuario } from "@/lib/barbearia";
import { formatarMoeda } from "@/lib/formatadores";
import {
  CATEGORIAS_DESPESA,
  CATEGORIAS_QUE_ABATEM_COMISSAO,
  FORMAS_PAGAMENTO,
  PERIODOS,
  baixarPlanilha,
  dataLocalISO,
  dataParaTimestamp,
  dentroDoIntervalo,
  diasAte,
  formatarData,
  intervaloDoPeriodo,
  lerDataSimples,
  nomeCategoria,
  nomeFormaPagamento,
  type Periodo,
} from "@/lib/financeiro";
import ModalEntrada from "@/components/financeiro/ModalEntrada";
import ModalSaida, { type SaidaPreenchida } from "@/components/financeiro/ModalSaida";
import ModalQuitar, { type DadosQuitacao } from "@/components/financeiro/ModalQuitar";
import RegistrarPagamentoCobranca from "@/components/planos/RegistrarPagamentoCobranca";
import AvisoUpgrade from "@/components/financeiro/AvisoUpgrade";
import { temFinanceiroCompleto } from "@/lib/planos-sistema";
import type {
  CobrancaPendente,
  Entrada,
  Opcao,
  ProfissionalFinanceiro,
  Saida,
} from "@/components/financeiro/tipos";

type Aba = "extrato" | "pagar" | "receber" | "profissionais" | "relatorio";

type ItemExtrato = {
  chave: string;
  tipo: "entrada" | "saida";
  data: Date;
  titulo: string;
  detalhe: string;
  selo: string;
  valor: number;
  forma: string | null;
  cancelado: boolean;
  entrada?: Entrada;
  saida?: Saida;
};

/** Períodos disponíveis no financeiro simples (plano Básico). */
const PERIODOS_SIMPLES: Periodo[] = ["hoje", "7dias", "mes"];

const soma = (lista: { valor: number }[]) => lista.reduce((total, item) => total + Number(item.valor), 0);

export default function FinanceiroPage() {
  const [carregando, setCarregando] = useState(true);
  const [barbeariaId, setBarbeariaId] = useState<string | null>(null);
  const [nomeBarbearia, setNomeBarbearia] = useState("barbearia");
  const [ehDono, setEhDono] = useState(false);
  const [cargo, setCargo] = useState<string | null>(null);
  const [faltaScript, setFaltaScript] = useState(false);
  const [planoSistema, setPlanoSistema] = useState<string | null>(null);
  const [recursoBloqueado, setRecursoBloqueado] = useState<string | null>(null);

  const [entradas, setEntradas] = useState<Entrada[]>([]);
  const [saidas, setSaidas] = useState<Saida[]>([]);
  const [cobrancas, setCobrancas] = useState<CobrancaPendente[]>([]);
  const [clientes, setClientes] = useState<Opcao[]>([]);
  const [profissionais, setProfissionais] = useState<ProfissionalFinanceiro[]>([]);

  const [periodo, setPeriodo] = useState<Periodo>("hoje");
  const [de, setDe] = useState(dataLocalISO());
  const [ate, setAte] = useState(dataLocalISO());
  const [aba, setAba] = useState<Aba>("extrato");
  const [filtroTipo, setFiltroTipo] = useState<"todos" | "entradas" | "saidas">("todos");
  const [busca, setBusca] = useState("");
  const [mostrarCancelados, setMostrarCancelados] = useState(false);

  const [modalEntrada, setModalEntrada] = useState<{ entrada: Entrada | null } | null>(null);
  const [modalSaida, setModalSaida] = useState<{ saida: Saida | null; preenchida?: SaidaPreenchida } | null>(
    null
  );
  const [quitando, setQuitando] = useState<{ entrada?: Entrada; saida?: Saida } | null>(null);

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function carregar() {
    const supabase = createClient();
    const { barbearia, tipoUsuario, cargo: cargoAtual, error } = await getBarbeariaDoUsuario();

    if (error || !barbearia) {
      console.error("Erro ao buscar barbearia:", error);
      setCarregando(false);
      return;
    }

    const dono = tipoUsuario === "dono";
    setBarbeariaId(barbearia.id);
    setNomeBarbearia(barbearia.nome);
    setEhDono(dono);
    setCargo(cargoAtual);

    const { data: status } = await supabase.rpc("status_assinatura_sistema");
    setPlanoSistema(Array.isArray(status) && status[0] ? status[0].plano_sistema : null);

    const [respEntradas, respSaidas, respCobrancas, respClientes, respProfissionais] = await Promise.all([
      supabase
        .from("pagamentos")
        .select("*")
        .eq("barbearia_id", barbearia.id)
        .order("data_pagamento", { ascending: false }),
      dono
        ? supabase
            .from("despesas")
            .select("*")
            .eq("barbearia_id", barbearia.id)
            .order("data_vencimento", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      supabase
        .from("cobrancas_planos")
        .select("id, cliente_id, valor, data_vencimento, status, descricao")
        .eq("barbearia_id", barbearia.id)
        .in("status", ["pendente", "atrasado"])
        .order("data_vencimento", { ascending: true }),
      supabase.from("clientes").select("id, nome").eq("barbearia_id", barbearia.id).order("nome"),
      supabase
        .from("profissionais")
        .select("id, nome, comissao_percentual")
        .eq("barbearia_id", barbearia.id)
        .order("nome"),
    ]);

    if (respEntradas.error) console.error("Erro ao carregar entradas:", respEntradas.error);
    if (respCobrancas.error) console.error("Erro ao carregar cobranças:", respCobrancas.error);
    if (respSaidas.error) {
      console.error("Erro ao carregar saídas:", respSaidas.error);
      setFaltaScript(["42P01", "PGRST205"].includes(respSaidas.error.code ?? ""));
    } else {
      setFaltaScript(false);
    }

    setEntradas((respEntradas.data as Entrada[]) || []);
    setSaidas((respSaidas.data as Saida[]) || []);
    setCobrancas((respCobrancas.data as CobrancaPendente[]) || []);
    setClientes(respClientes.data || []);
    setProfissionais((respProfissionais.data as ProfissionalFinanceiro[]) || []);
    setCarregando(false);
  }

  const nomeCliente = (id: string | null) => clientes.find((c) => c.id === id)?.nome ?? null;
  const nomeProfissional = (id: string | null) => profissionais.find((p) => p.id === id)?.nome ?? null;

  // Plano Básico: financeiro simples (sem contas a pagar, comissões, relatório, planilha e outros períodos).
  const completo = temFinanceiroCompleto(planoSistema);
  const periodoBloqueado = (valor: Periodo) => !completo && !PERIODOS_SIMPLES.includes(valor);

  // Cálculos ---------------------------------------------------------------------

  const intervalo = useMemo(() => intervaloDoPeriodo(periodo, de, ate), [periodo, de, ate]);

  const entradasPagas = useMemo(
    () => entradas.filter((e) => e.status === "pago" && dentroDoIntervalo(new Date(e.data_pagamento), intervalo)),
    [entradas, intervalo]
  );

  const saidasPagas = useMemo(
    () =>
      saidas.filter(
        (s) => s.status === "pago" && s.data_pagamento && dentroDoIntervalo(new Date(s.data_pagamento), intervalo)
      ),
    [saidas, intervalo]
  );

  const totalEntradas = soma(entradasPagas);
  const totalSaidas = soma(saidasPagas);
  const saldo = totalEntradas - totalSaidas;
  const dinheiroNoCaixa =
    soma(entradasPagas.filter((e) => e.forma_pagamento === "dinheiro")) -
    soma(saidasPagas.filter((s) => s.forma_pagamento === "dinheiro"));
  const atendimentosNoPeriodo = entradasPagas.filter((e) => e.agendamento_id).length;
  const ticketMedio = entradasPagas.length ? totalEntradas / entradasPagas.length : 0;

  const fiados = useMemo(
    () =>
      entradas
        .filter((e) => e.status === "pendente")
        .sort((a, b) => a.data_pagamento.localeCompare(b.data_pagamento)),
    [entradas]
  );
  const totalAReceber = soma(fiados) + soma(cobrancas);
  const quantidadeAReceber = fiados.length + cobrancas.length;

  const contasAPagar = useMemo(
    () =>
      saidas
        .filter((s) => s.status === "pendente")
        .sort((a, b) => a.data_vencimento.localeCompare(b.data_vencimento)),
    [saidas]
  );
  const contasVencidas = contasAPagar.filter((s) => diasAte(s.data_vencimento) < 0);
  const contasProximas = contasAPagar.filter((s) => {
    const dias = diasAte(s.data_vencimento);
    return dias >= 0 && dias <= 3;
  });

  const extrato = useMemo(() => {
    const itens: ItemExtrato[] = [];
    const termo = busca.trim().toLowerCase();

    if (filtroTipo !== "saidas") {
      for (const entrada of entradas) {
        const data = new Date(entrada.data_pagamento);
        const cancelado = entrada.status === "cancelado";
        if (entrada.status === "pendente" || (cancelado && !mostrarCancelados)) continue;
        if (!dentroDoIntervalo(data, intervalo)) continue;

        const cliente = nomeCliente(entrada.cliente_id);
        itens.push({
          chave: `e-${entrada.id}`,
          tipo: "entrada",
          data,
          titulo: cliente ?? entrada.descricao ?? "Entrada",
          detalhe: [cliente ? entrada.descricao : null, nomeProfissional(entrada.profissional_id)]
            .filter(Boolean)
            .join(" • "),
          selo:
            entrada.origem === "plano"
              ? "Plano de cortes"
              : entrada.agendamento_id
                ? "Atendimento"
                : "Lançamento manual",
          valor: Number(entrada.valor),
          forma: entrada.forma_pagamento,
          cancelado,
          entrada,
        });
      }
    }

    if (filtroTipo !== "entradas") {
      for (const saida of saidas) {
        const cancelado = saida.status === "cancelado";
        if (saida.status === "pendente" || (cancelado && !mostrarCancelados)) continue;
        const data = saida.data_pagamento ? new Date(saida.data_pagamento) : lerDataSimples(saida.data_vencimento);
        if (!dentroDoIntervalo(data, intervalo)) continue;

        itens.push({
          chave: `s-${saida.id}`,
          tipo: "saida",
          data,
          titulo: saida.descricao,
          detalhe: [nomeProfissional(saida.profissional_id), saida.observacao].filter(Boolean).join(" • "),
          selo: nomeCategoria(saida.categoria),
          valor: Number(saida.valor),
          forma: saida.forma_pagamento,
          cancelado,
          saida,
        });
      }
    }

    return itens
      .filter((item) => !termo || `${item.titulo} ${item.detalhe} ${item.selo}`.toLowerCase().includes(termo))
      .sort((a, b) => b.data.getTime() - a.data.getTime());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entradas, saidas, intervalo, filtroTipo, busca, mostrarCancelados, clientes, profissionais]);

  const porProfissional = useMemo(
    () =>
      profissionais
        .map((profissional) => {
          const producaoLista = entradasPagas.filter((e) => e.profissional_id === profissional.id);
          const producao = soma(producaoLista);
          const percentual = Number(profissional.comissao_percentual ?? 0);
          const comissao = (producao * percentual) / 100;
          const jaPago = soma(
            saidasPagas.filter(
              (s) => s.profissional_id === profissional.id && CATEGORIAS_QUE_ABATEM_COMISSAO.includes(s.categoria)
            )
          );
          return {
            ...profissional,
            atendimentos: producaoLista.length,
            producao,
            percentual,
            comissao,
            jaPago,
            aPagar: Math.max(0, comissao - jaPago),
          };
        })
        .filter((item) => item.producao > 0 || item.jaPago > 0)
        .sort((a, b) => b.producao - a.producao),
    [profissionais, entradasPagas, saidasPagas]
  );
  const semProfissional = soma(entradasPagas.filter((e) => !e.profissional_id));

  const entradasPorForma = FORMAS_PAGAMENTO.map((forma) => ({
    nome: forma.label,
    total: soma(entradasPagas.filter((e) => e.forma_pagamento === forma.value)),
  }));
  const entradasPorOrigem = [
    { nome: "Atendimentos", total: soma(entradasPagas.filter((e) => e.agendamento_id && e.origem !== "plano")) },
    { nome: "Planos de cortes", total: soma(entradasPagas.filter((e) => e.origem === "plano")) },
    {
      nome: "Lançamentos manuais",
      total: soma(entradasPagas.filter((e) => !e.agendamento_id && e.origem !== "plano")),
    },
  ];
  const saidasPorCategoria = CATEGORIAS_DESPESA.map((categoria) => ({
    nome: categoria.label,
    total: soma(saidasPagas.filter((s) => s.categoria === categoria.value)),
  }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);

  // Ações ------------------------------------------------------------------------

  async function alterarStatusEntrada(entrada: Entrada, status: string) {
    if (status === "cancelado" && !confirm("Cancelar esta entrada? Ela deixa de contar no caixa.")) return;
    const { error } = await createClient()
      .from("pagamentos")
      .update({ status })
      .eq("id", entrada.id)
      .eq("barbearia_id", barbeariaId!);
    if (error) {
      console.error("Erro ao alterar entrada:", error);
      alert("Não foi possível alterar a entrada.");
      return;
    }
    setEntradas((lista) => lista.map((item) => (item.id === entrada.id ? { ...item, status } : item)));
  }

  async function excluirEntrada(entrada: Entrada) {
    if (!confirm("Excluir esta entrada de vez? Para só tirar do caixa, use Cancelar.")) return;
    const { error } = await createClient()
      .from("pagamentos")
      .delete()
      .eq("id", entrada.id)
      .eq("barbearia_id", barbeariaId!);
    if (error) {
      console.error("Erro ao excluir entrada:", error);
      alert("Não foi possível excluir a entrada.");
      return;
    }
    setEntradas((lista) => lista.filter((item) => item.id !== entrada.id));
  }

  async function excluirSaida(saida: Saida) {
    const aviso =
      saida.recorrente && saida.status === "pendente"
        ? "Excluir esta conta? Como ela se repete todo mês, os próximos meses também deixam de ser criados."
        : "Excluir esta saída?";
    if (!confirm(aviso)) return;
    const { error } = await createClient()
      .from("despesas")
      .delete()
      .eq("id", saida.id)
      .eq("barbearia_id", barbeariaId!);
    if (error) {
      console.error("Erro ao excluir saída:", error);
      alert("Não foi possível excluir a saída.");
      return;
    }
    setSaidas((lista) => lista.filter((item) => item.id !== saida.id));
  }

  async function quitar({ valor, forma, data }: DadosQuitacao) {
    const supabase = createClient();
    const dados = { status: "pago", valor, forma_pagamento: forma, data_pagamento: dataParaTimestamp(data) };

    const { error } = quitando?.saida
      ? await supabase.from("despesas").update(dados).eq("id", quitando.saida.id).eq("barbearia_id", barbeariaId!)
      : await supabase
          .from("pagamentos")
          .update(dados)
          .eq("id", quitando!.entrada!.id)
          .eq("barbearia_id", barbeariaId!);

    if (error) {
      console.error("Erro ao quitar:", error);
      return "Não foi possível salvar. Tente novamente.";
    }

    setQuitando(null);
    await carregar();
    return null;
  }

  function aoSalvar() {
    setModalEntrada(null);
    setModalSaida(null);
    carregar();
  }

  function exportar() {
    const linhas: (string | number)[][] = [
      ["Data", "Tipo", "Descrição", "Categoria / origem", "Detalhe", "Forma", "Situação", "Valor"],
      ...extrato.map((item) => [
        item.data.toLocaleDateString("pt-BR"),
        item.tipo === "entrada" ? "Entrada" : "Saída",
        item.titulo,
        item.selo,
        item.detalhe,
        item.forma ? nomeFormaPagamento(item.forma) : "",
        item.cancelado ? "Cancelado" : "Pago",
        item.cancelado ? 0 : item.tipo === "entrada" ? item.valor : -item.valor,
      ]),
      [],
      ["", "", "Total de entradas", "", "", "", "", totalEntradas],
      ["", "", "Total de saídas", "", "", "", "", -totalSaidas],
      ["", "", "Saldo", "", "", "", "", saldo],
    ];

    const fim = new Date(intervalo.fim.getTime() - 1);
    const nome = `financeiro-${nomeBarbearia}-${dataLocalISO(intervalo.inicio)}-a-${dataLocalISO(fim)}`
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9-]+/g, "-");
    baixarPlanilha(`${nome}.csv`, linhas);
  }

  // Tela -------------------------------------------------------------------------

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-white">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-zinc-700 border-t-white" />
          <p className="text-sm text-zinc-500">Carregando financeiro...</p>
        </div>
      </main>
    );
  }

  const fimIntervalo = new Date(intervalo.fim.getTime() - 1);
  const textoIntervalo =
    dataLocalISO(intervalo.inicio) === dataLocalISO(fimIntervalo)
      ? formatarData(intervalo.inicio)
      : `${formatarData(intervalo.inicio)} a ${formatarData(fimIntervalo)}`;

  const abas: { valor: Aba; nome: string; contador?: number; alerta?: boolean; bloqueio?: string }[] = [
    { valor: "extrato", nome: "Extrato" },
    ...(ehDono
      ? [
          completo
            ? { valor: "pagar" as Aba, nome: "Contas a pagar", contador: contasAPagar.length, alerta: contasVencidas.length > 0 }
            : { valor: "pagar" as Aba, nome: "Contas a pagar", bloqueio: "Contas a pagar" },
        ]
      : []),
    { valor: "receber", nome: "A receber", contador: completo ? quantidadeAReceber : fiados.length },
    ...(ehDono
      ? [{ valor: "profissionais" as Aba, nome: "Comissões", bloqueio: completo ? undefined : "Comissões e vales" }]
      : []),
    { valor: "relatorio", nome: "Relatório", bloqueio: completo ? undefined : "O relatório financeiro" },
  ];

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-6 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* CABEÇALHO */}
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-1 text-sm text-zinc-500">Controle financeiro</p>
            <h1 className="text-3xl font-bold tracking-tight">Financeiro</h1>
            <p className="mt-2 text-sm text-zinc-400">
              {ehDono
                ? "Tudo o que entrou e saiu da barbearia, contas a pagar e comissões."
                : "Recebimentos da barbearia."}
            </p>
            {!ehDono && <p className="mt-1 text-xs text-zinc-600">{cargo || "Membro"} • acesso às entradas</p>}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:flex">
            <button
              type="button"
              onClick={() => setModalEntrada({ entrada: null })}
              className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400"
            >
              + Entrada
            </button>
            {ehDono && (
              <button
                type="button"
                onClick={() => setModalSaida({ saida: null })}
                disabled={faltaScript}
                className="rounded-xl bg-red-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-400 disabled:opacity-40"
              >
                − Saída
              </button>
            )}
            <button
              type="button"
              onClick={completo ? exportar : () => setRecursoBloqueado("Exportar planilha")}
              className="col-span-2 rounded-xl border border-zinc-800 px-5 py-3 text-sm font-medium text-zinc-300 transition hover:bg-zinc-900 sm:col-span-1"
            >
              Exportar planilha{completo ? "" : " 🔒"}
            </button>
          </div>
        </div>

        {ehDono && faltaScript && (
          <div className="mb-6 rounded-2xl border border-yellow-900 bg-yellow-950/30 p-4 text-sm text-yellow-200">
            Para lançar saídas e contas a pagar, rode o arquivo <strong>supabase/financeiro_completo.sql</strong>{" "}
            no SQL Editor do Supabase e recarregue a página.
          </div>
        )}

        {/* AVISOS DE CONTAS */}
        {ehDono && completo && (contasVencidas.length > 0 || contasProximas.length > 0) && (
          <button
            type="button"
            onClick={() => setAba("pagar")}
            className={`mb-6 flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left text-sm transition ${
              contasVencidas.length > 0
                ? "border-red-900 bg-red-950/30 text-red-200 hover:bg-red-950/50"
                : "border-yellow-900 bg-yellow-950/20 text-yellow-200 hover:bg-yellow-950/40"
            }`}
          >
            <span>
              {contasVencidas.length > 0
                ? `${contasVencidas.length} conta(s) vencida(s): ${formatarMoeda(soma(contasVencidas))}`
                : `${contasProximas.length} conta(s) vencendo nos próximos dias: ${formatarMoeda(soma(contasProximas))}`}
            </span>
            <span className="shrink-0 font-semibold">Ver contas →</span>
          </button>
        )}

        {/* PERÍODO */}
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-2">
            {PERIODOS.map((item) => {
              const bloqueado = periodoBloqueado(item.value);
              return (
                <button
                  key={item.value}
                  type="button"
                  onClick={() =>
                    bloqueado ? setRecursoBloqueado(`O período “${item.label}”`) : setPeriodo(item.value)
                  }
                  className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                    periodo === item.value
                      ? "bg-white text-black"
                      : bloqueado
                        ? "border border-zinc-900 text-zinc-600 hover:text-zinc-400"
                        : "border border-zinc-800 text-zinc-400 hover:bg-zinc-900 hover:text-white"
                  }`}
                >
                  {item.label}
                  {bloqueado && " 🔒"}
                </button>
              );
            })}
          </div>

          {periodo === "personalizado" ? (
            <div className="flex items-center gap-2 text-sm">
              <input
                type="date"
                value={de}
                onChange={(e) => setDe(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 outline-none focus:border-zinc-600"
              />
              <span className="text-zinc-500">até</span>
              <input
                type="date"
                value={ate}
                onChange={(e) => setAte(e.target.value)}
                className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 outline-none focus:border-zinc-600"
              />
            </div>
          ) : (
            <p className="text-sm text-zinc-500">{textoIntervalo}</p>
          )}
        </div>

        {/* CARDS */}
        <div className="mb-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
          <Cartao titulo="Entradas" valor={formatarMoeda(totalEntradas)} cor="text-emerald-400">
            {entradasPagas.length} recebimento(s)
          </Cartao>
          {ehDono ? (
            <>
              <Cartao titulo="Saídas" valor={formatarMoeda(totalSaidas)} cor="text-red-400">
                {saidasPagas.length} pagamento(s)
              </Cartao>
              <Cartao
                titulo="Saldo do período"
                valor={formatarMoeda(saldo)}
                cor={saldo >= 0 ? "text-white" : "text-red-400"}
              >
                {saldo >= 0 ? "Entrou mais do que saiu" : "Saiu mais do que entrou"}
              </Cartao>
              <Cartao
                titulo="Dinheiro no caixa"
                valor={formatarMoeda(dinheiroNoCaixa)}
                cor={dinheiroNoCaixa >= 0 ? "text-white" : "text-red-400"}
              >
                Entradas − saídas em espécie
              </Cartao>
            </>
          ) : (
            <>
              <Cartao titulo="Atendimentos" valor={String(atendimentosNoPeriodo)}>
                Concluídos e pagos
              </Cartao>
              <Cartao titulo="Ticket médio" valor={formatarMoeda(ticketMedio)}>
                Por recebimento
              </Cartao>
              <Cartao titulo="A receber" valor={formatarMoeda(totalAReceber)} cor="text-yellow-400">
                Fiado e planos em aberto
              </Cartao>
            </>
          )}
        </div>

        {ehDono && (
          <div className={`mb-6 grid grid-cols-1 gap-3 ${completo ? "sm:grid-cols-2" : ""}`}>
            <Pendencia
              titulo="A receber"
              valor={completo ? totalAReceber : soma(fiados)}
              detalhe={
                completo
                  ? quantidadeAReceber
                    ? `${quantidadeAReceber} em aberto (fiado e planos)`
                    : "Nada em aberto"
                  : fiados.length
                    ? `${fiados.length} fiado(s) em aberto`
                    : "Nenhum fiado em aberto"
              }
              cor="text-yellow-400"
              onClick={() => setAba("receber")}
            />
            {completo && (
            <Pendencia
              titulo="A pagar"
              valor={soma(contasAPagar)}
              detalhe={
                contasAPagar.length
                  ? `${contasAPagar.length} conta(s)${contasVencidas.length ? ` • ${contasVencidas.length} vencida(s)` : ""}`
                  : "Nenhuma conta em aberto"
              }
              cor={contasVencidas.length ? "text-red-400" : "text-zinc-200"}
              onClick={() => setAba("pagar")}
            />
            )}
          </div>
        )}

        {/* ABAS */}
        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-zinc-800">
          {abas.map((item) => (
            <button
              key={item.valor}
              type="button"
              onClick={() => (item.bloqueio ? setRecursoBloqueado(item.bloqueio) : setAba(item.valor))}
              className={`flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                aba === item.valor
                  ? "border-white text-white"
                  : item.bloqueio
                    ? "border-transparent text-zinc-600 hover:text-zinc-400"
                    : "border-transparent text-zinc-500 hover:text-zinc-300"
              }`}
            >
              {item.nome}
              {item.bloqueio && <span className="text-xs">🔒</span>}
              {item.contador ? (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    item.alerta ? "bg-red-500 text-white" : "bg-zinc-800 text-zinc-300"
                  }`}
                >
                  {item.contador}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {/* EXTRATO */}
        {aba === "extrato" && (
          <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <div className="flex flex-col gap-3 border-b border-zinc-800 p-4 md:flex-row md:items-center">
              {ehDono && (
                <div className="flex gap-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1">
                  {(
                    [
                      ["todos", "Tudo"],
                      ["entradas", "Entradas"],
                      ["saidas", "Saídas"],
                    ] as const
                  ).map(([valor, nome]) => (
                    <button
                      key={valor}
                      type="button"
                      onClick={() => setFiltroTipo(valor)}
                      className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                        filtroTipo === valor ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      {nome}
                    </button>
                  ))}
                </div>
              )}
              <input
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Buscar por cliente, descrição, categoria..."
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-2.5 text-sm outline-none placeholder:text-zinc-600 focus:border-zinc-600"
              />
              <label className="flex cursor-pointer items-center gap-2 text-sm text-zinc-400">
                <input
                  type="checkbox"
                  checked={mostrarCancelados}
                  onChange={(e) => setMostrarCancelados(e.target.checked)}
                  className="h-4 w-4 accent-white"
                />
                Mostrar cancelados
              </label>
            </div>

            {extrato.length === 0 ? (
              <Vazio
                titulo="Nenhuma movimentação neste período"
                texto="Os atendimentos concluídos na agenda entram aqui sozinhos. Use + Entrada ou − Saída para o resto."
              />
            ) : (
              <ul className="divide-y divide-zinc-800">
                {extrato.map((item) => (
                  <li
                    key={item.chave}
                    className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between ${
                      item.cancelado ? "opacity-50" : ""
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${
                          item.tipo === "entrada"
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {item.tipo === "entrada" ? "↓" : "↑"}
                      </span>
                      <div className="min-w-0">
                        <p className={`truncate font-medium ${item.cancelado ? "line-through" : ""}`}>
                          {item.titulo}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          {item.data.toLocaleDateString("pt-BR")}
                          {item.forma ? ` • ${nomeFormaPagamento(item.forma)}` : ""}
                          {item.detalhe ? ` • ${item.detalhe}` : ""}
                        </p>
                        <span className="mt-1 inline-block rounded-full border border-zinc-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-zinc-500">
                          {item.cancelado ? "Cancelado" : item.selo}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <span
                        className={`text-right font-semibold ${
                          item.tipo === "entrada" ? "text-emerald-400" : "text-red-400"
                        }`}
                      >
                        {item.tipo === "entrada" ? "+ " : "− "}
                        {formatarMoeda(item.valor)}
                      </span>
                      <div className="flex gap-1">
                        {item.entrada && (
                          <>
                            {!item.cancelado && (
                              <BotaoAcao onClick={() => setModalEntrada({ entrada: item.entrada! })}>
                                Editar
                              </BotaoAcao>
                            )}
                            <BotaoAcao
                              onClick={() =>
                                alterarStatusEntrada(item.entrada!, item.cancelado ? "pago" : "cancelado")
                              }
                            >
                              {item.cancelado ? "Reativar" : "Cancelar"}
                            </BotaoAcao>
                            {ehDono && (
                              <BotaoAcao perigo onClick={() => excluirEntrada(item.entrada!)}>
                                Excluir
                              </BotaoAcao>
                            )}
                          </>
                        )}
                        {item.saida && (
                          <>
                            <BotaoAcao onClick={() => setModalSaida({ saida: item.saida! })}>Editar</BotaoAcao>
                            <BotaoAcao perigo onClick={() => excluirSaida(item.saida!)}>
                              Excluir
                            </BotaoAcao>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {/* CONTAS A PAGAR */}
        {aba === "pagar" && ehDono && completo && (
          <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <div className="flex flex-col gap-3 border-b border-zinc-800 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold">Contas a pagar</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Todas as contas em aberto, da mais antiga para a mais nova.
                </p>
              </div>
              <button
                type="button"
                disabled={faltaScript}
                onClick={() => setModalSaida({ saida: null, preenchida: { situacao: "pendente" } })}
                className="rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-40"
              >
                + Nova conta
              </button>
            </div>

            {contasAPagar.length === 0 ? (
              <Vazio
                titulo="Nenhuma conta em aberto"
                texto="Cadastre aluguel, luz, internet e fornecedores com a data de vencimento para não esquecer de pagar."
              />
            ) : (
              <ul className="divide-y divide-zinc-800">
                {contasAPagar.map((conta) => {
                  const dias = diasAte(conta.data_vencimento);
                  return (
                    <li
                      key={conta.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {conta.descricao}
                          {conta.recorrente && (
                            <span className="ml-2 text-xs font-normal text-zinc-500">↻ todo mês</span>
                          )}
                        </p>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {nomeCategoria(conta.categoria)} • vence {formatarData(conta.data_vencimento)}
                        </p>
                        <SeloVencimento dias={dias} />
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="font-semibold">{formatarMoeda(Number(conta.valor))}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setQuitando({ saida: conta })}
                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
                          >
                            Pagar
                          </button>
                          <BotaoAcao onClick={() => setModalSaida({ saida: conta })}>Editar</BotaoAcao>
                          <BotaoAcao perigo onClick={() => excluirSaida(conta)}>
                            Excluir
                          </BotaoAcao>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}

        {/* A RECEBER */}
        {aba === "receber" && (
          <section className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
              <div className="border-b border-zinc-800 p-5">
                <h2 className="font-semibold">Fiado</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Atendimentos e vendas que o cliente ainda vai pagar. Na agenda, ao concluir, escolha “Fiado”.
                </p>
              </div>
              {fiados.length === 0 ? (
                <Vazio titulo="Nenhum fiado em aberto" texto="Quando alguém ficar devendo, aparece aqui." />
              ) : (
                <ul className="divide-y divide-zinc-800">
                  {fiados.map((fiado) => (
                    <li
                      key={fiado.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">
                          {nomeCliente(fiado.cliente_id) ?? fiado.descricao ?? "Cliente"}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-zinc-500">
                          Desde {formatarData(fiado.data_pagamento)}
                          {nomeCliente(fiado.cliente_id) && fiado.descricao ? ` • ${fiado.descricao}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:justify-end">
                        <span className="font-semibold text-yellow-400">{formatarMoeda(Number(fiado.valor))}</span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => setQuitando({ entrada: fiado })}
                            className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200"
                          >
                            Receber
                          </button>
                          <BotaoAcao onClick={() => setModalEntrada({ entrada: fiado })}>Editar</BotaoAcao>
                          <BotaoAcao perigo onClick={() => alterarStatusEntrada(fiado, "cancelado")}>
                            Cancelar
                          </BotaoAcao>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {completo && (
            <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
              <div className="border-b border-zinc-800 p-5">
                <h2 className="font-semibold">Planos de cortes em aberto</h2>
                <p className="mt-1 text-sm text-zinc-500">
                  Mensalidades dos clientes de plano que ainda não foram pagas.
                </p>
              </div>
              {cobrancas.length === 0 ? (
                <Vazio titulo="Nenhuma mensalidade em aberto" texto="Os planos dos seus clientes estão em dia." />
              ) : (
                <ul className="divide-y divide-zinc-800">
                  {cobrancas.map((cobranca) => {
                    const dias = diasAte(cobranca.data_vencimento);
                    return (
                      <li
                        key={cobranca.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <p className="truncate font-medium">{nomeCliente(cobranca.cliente_id) ?? "Cliente"}</p>
                          <p className="mt-0.5 truncate text-xs text-zinc-500">
                            {cobranca.descricao ?? "Mensalidade do plano"} • vence{" "}
                            {formatarData(cobranca.data_vencimento)}
                          </p>
                          <SeloVencimento dias={dias} />
                        </div>
                        <div className="flex items-center justify-between gap-3 sm:justify-end">
                          <span className="font-semibold text-yellow-400">
                            {formatarMoeda(Number(cobranca.valor))}
                          </span>
                          <RegistrarPagamentoCobranca cobrancaId={cobranca.id} onPago={carregar} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
            )}
          </section>
        )}

        {/* COMISSÕES */}
        {aba === "profissionais" && ehDono && completo && (
          <section className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
            <div className="border-b border-zinc-800 p-5">
              <h2 className="font-semibold">Comissões • {textoIntervalo}</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Escolha o período (ex.: Este mês) e pague o que falta. Comissões e vales já pagos são descontados.
              </p>
            </div>

            {porProfissional.length === 0 ? (
              <Vazio
                titulo="Nenhuma produção neste período"
                texto="Ao concluir um atendimento na agenda, informe o profissional para calcular a comissão."
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead>
                    <tr className="border-b border-zinc-800 text-left text-xs text-zinc-500">
                      <th className="px-5 py-3 font-medium">Profissional</th>
                      <th className="px-3 py-3 text-right font-medium">Atend.</th>
                      <th className="px-3 py-3 text-right font-medium">Produção</th>
                      <th className="px-3 py-3 text-right font-medium">Comissão</th>
                      <th className="px-3 py-3 text-right font-medium">Já pago / vales</th>
                      <th className="px-3 py-3 text-right font-medium">Falta pagar</th>
                      <th className="px-5 py-3" />
                    </tr>
                  </thead>
                  <tbody>
                    {porProfissional.map((item) => (
                      <tr key={item.id} className="border-b border-zinc-800/60 last:border-0">
                        <td className="px-5 py-3 font-medium">{item.nome}</td>
                        <td className="px-3 py-3 text-right text-zinc-400">{item.atendimentos}</td>
                        <td className="px-3 py-3 text-right">{formatarMoeda(item.producao)}</td>
                        <td className="px-3 py-3 text-right">
                          {item.percentual > 0 ? (
                            <>
                              {formatarMoeda(item.comissao)}
                              <span className="ml-1 text-xs text-zinc-500">
                                ({String(item.percentual).replace(".", ",")}%)
                              </span>
                            </>
                          ) : (
                            <span className="text-xs text-zinc-600">sem %</span>
                          )}
                        </td>
                        <td className="px-3 py-3 text-right text-zinc-400">{formatarMoeda(item.jaPago)}</td>
                        <td className="px-3 py-3 text-right font-semibold text-emerald-400">
                          {formatarMoeda(item.aPagar)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <div className="flex justify-end gap-1">
                            <BotaoAcao
                              onClick={() =>
                                setModalSaida({
                                  saida: null,
                                  preenchida: { categoria: "vale", profissionalId: item.id },
                                })
                              }
                            >
                              Vale
                            </BotaoAcao>
                            <button
                              type="button"
                              disabled={item.aPagar <= 0 || faltaScript}
                              onClick={() =>
                                setModalSaida({
                                  saida: null,
                                  preenchida: {
                                    categoria: "comissao",
                                    profissionalId: item.id,
                                    valor: Math.round(item.aPagar * 100) / 100,
                                    descricao: `Comissão — ${item.nome} (${textoIntervalo})`,
                                  },
                                })
                              }
                              className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-30"
                            >
                              Pagar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {(porProfissional.some((item) => item.percentual === 0) || semProfissional > 0) && (
              <div className="space-y-1 border-t border-zinc-800 p-4 text-xs text-zinc-500">
                {porProfissional.some((item) => item.percentual === 0) && (
                  <p>Para calcular a comissão, informe o percentual em Profissionais.</p>
                )}
                {semProfissional > 0 && (
                  <p>
                    {formatarMoeda(semProfissional)} recebidos neste período estão sem profissional e não entram em
                    comissão.
                  </p>
                )}
              </div>
            )}
          </section>
        )}

        {/* RELATÓRIO */}
        {aba === "relatorio" && completo && (
          <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Barras titulo="Entradas por forma de pagamento" itens={entradasPorForma} cor="bg-emerald-400" />
            <Barras titulo="Entradas por origem" itens={entradasPorOrigem} cor="bg-emerald-400" />
            {ehDono && (
              <Barras
                titulo="Saídas por categoria"
                itens={saidasPorCategoria}
                cor="bg-red-400"
                vazio="Nenhuma saída neste período."
              />
            )}
            {ehDono && (
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
                <h2 className="mb-4 font-semibold">Resumo • {textoIntervalo}</h2>
                <dl className="space-y-3 text-sm">
                  <LinhaResumo nome="Entradas" valor={totalEntradas} cor="text-emerald-400" />
                  <LinhaResumo nome="Saídas" valor={-totalSaidas} cor="text-red-400" />
                  <div className="border-t border-zinc-800 pt-3">
                    <LinhaResumo nome="Saldo" valor={saldo} cor={saldo >= 0 ? "text-white" : "text-red-400"} forte />
                  </div>
                  <LinhaResumo nome="Ticket médio" valor={ticketMedio} />
                  <LinhaResumo
                    nome="Retiradas do dono"
                    valor={-soma(saidasPagas.filter((s) => s.categoria === "retirada"))}
                  />
                  <LinhaResumo nome="A receber (total em aberto)" valor={totalAReceber} cor="text-yellow-400" />
                  <LinhaResumo nome="A pagar (total em aberto)" valor={-soma(contasAPagar)} />
                </dl>
              </div>
            )}
          </section>
        )}
      </div>

      {/* MODAIS */}
      {modalEntrada && barbeariaId && (
        <ModalEntrada
          barbeariaId={barbeariaId}
          entrada={modalEntrada.entrada}
          clientes={clientes}
          profissionais={profissionais}
          onSalvo={aoSalvar}
          onFechar={() => setModalEntrada(null)}
        />
      )}

      {modalSaida && barbeariaId && (
        <ModalSaida
          barbeariaId={barbeariaId}
          saida={modalSaida.saida}
          preenchida={modalSaida.preenchida}
          permiteContasAPagar={completo}
          profissionais={profissionais}
          onSalvo={aoSalvar}
          onFechar={() => setModalSaida(null)}
        />
      )}

      {quitando && (
        <ModalQuitar
          tipo={quitando.saida ? "pagar" : "receber"}
          descricao={
            quitando.saida
              ? quitando.saida.descricao
              : (nomeCliente(quitando.entrada!.cliente_id) ?? quitando.entrada!.descricao ?? "Fiado")
          }
          valor={Number((quitando.saida ?? quitando.entrada)!.valor)}
          onConfirmar={quitar}
          onFechar={() => setQuitando(null)}
        />
      )}

      {recursoBloqueado && (
        <AvisoUpgrade recurso={recursoBloqueado} onFechar={() => setRecursoBloqueado(null)} />
      )}
    </main>
  );
}

// Peças da tela ----------------------------------------------------------------------

function Cartao({
  titulo,
  valor,
  cor = "text-white",
  children,
}: {
  titulo: string;
  valor: string;
  cor?: string;
  children: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 sm:p-5">
      <p className="text-sm text-zinc-500">{titulo}</p>
      <p className={`mt-2 truncate text-xl font-bold sm:text-2xl ${cor}`}>{valor}</p>
      <p className="mt-1 truncate text-xs text-zinc-500">{children}</p>
    </div>
  );
}

function Pendencia({
  titulo,
  valor,
  detalhe,
  cor,
  onClick,
}: {
  titulo: string;
  valor: number;
  detalhe: string;
  cor: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-between rounded-2xl border border-zinc-800 bg-zinc-900 p-4 text-left transition hover:border-zinc-700"
    >
      <div>
        <p className="text-sm text-zinc-500">{titulo}</p>
        <p className="mt-0.5 text-xs text-zinc-600">{detalhe}</p>
      </div>
      <span className={`text-lg font-bold ${cor}`}>{formatarMoeda(valor)}</span>
    </button>
  );
}

function BotaoAcao({
  children,
  onClick,
  perigo,
}: {
  children: ReactNode;
  onClick: () => void;
  perigo?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border px-2.5 py-1.5 text-xs transition ${
        perigo
          ? "border-red-900/50 text-red-400 hover:bg-red-950/30"
          : "border-zinc-800 text-zinc-300 hover:bg-zinc-800"
      }`}
    >
      {children}
    </button>
  );
}

function SeloVencimento({ dias }: { dias: number }) {
  const [texto, classe] =
    dias < 0
      ? [`Vencida há ${-dias} dia(s)`, "bg-red-500/10 text-red-400"]
      : dias === 0
        ? ["Vence hoje", "bg-yellow-500/10 text-yellow-400"]
        : dias <= 3
          ? [`Vence em ${dias} dia(s)`, "bg-yellow-500/10 text-yellow-400"]
          : [`Em ${dias} dias`, "bg-zinc-800 text-zinc-400"];

  return <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${classe}`}>{texto}</span>;
}

function Vazio({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div className="p-10 text-center">
      <p className="font-semibold">{titulo}</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-zinc-500">{texto}</p>
    </div>
  );
}

function Barras({
  titulo,
  itens,
  cor,
  vazio = "Nada neste período.",
}: {
  titulo: string;
  itens: { nome: string; total: number }[];
  cor: string;
  vazio?: string;
}) {
  const maior = Math.max(...itens.map((item) => item.total), 1);
  const total = itens.reduce((acc, item) => acc + item.total, 0);

  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
      <h2 className="mb-4 font-semibold">{titulo}</h2>
      {total === 0 ? (
        <p className="text-sm text-zinc-500">{vazio}</p>
      ) : (
        <div className="space-y-4">
          {itens.map((item) => (
            <div key={item.nome}>
              <div className="mb-1.5 flex justify-between gap-3 text-sm">
                <span className="text-zinc-400">{item.nome}</span>
                <span className="font-medium">
                  {formatarMoeda(item.total)}
                  <span className="ml-2 text-xs text-zinc-500">{Math.round((item.total / total) * 100)}%</span>
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full ${cor}`}
                  style={{ width: `${item.total > 0 ? Math.max((item.total / maior) * 100, 3) : 0}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function LinhaResumo({
  nome,
  valor,
  cor = "text-zinc-200",
  forte,
}: {
  nome: string;
  valor: number;
  cor?: string;
  forte?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className={forte ? "font-semibold" : "text-zinc-400"}>{nome}</dt>
      <dd className={`${forte ? "text-lg font-bold" : "font-medium"} ${cor}`}>{formatarMoeda(valor)}</dd>
    </div>
  );
}
