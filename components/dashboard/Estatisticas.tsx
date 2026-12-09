"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";
import { getBarbeariaDoUsuario } from "@/lib/barbearia";
import { formatarMoeda } from "@/lib/formatadores";
import { normalizarStatus } from "@/lib/status";

type AgendamentoBruto = {
  id: string;
  data_hora: string;
  status: string | null;
  cliente_id: string | null;
  profissional_id: string | null;
  servico_id: string | null;
};

type Atendimento = {
  id: string;
  data: Date;
  clienteId: string | null;
  profissionalId: string | null;
  servicos: string[];
};

type Cliente = { id: string; nome: string; telefone: string | null };
type Opcao = { id: string; nome: string };
type Servico = { id: string; nome: string; preco: number | null };

const PERIODOS = [
  { value: "mes", label: "Este mês" },
  { value: "mes_passado", label: "Mês passado" },
  { value: "90", label: "90 dias" },
  { value: "365", label: "12 meses" },
] as const;

type Periodo = (typeof PERIODOS)[number]["value"];

const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const ORDEM_SEMANA = [1, 2, 3, 4, 5, 6, 0]; // segunda primeiro
const DIAS_SUMIDO = 30;

function intervalo(periodo: Periodo) {
  const agora = new Date();
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const amanha = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);

  if (periodo === "mes") return { inicio: new Date(hoje.getFullYear(), hoje.getMonth(), 1), fim: amanha };
  if (periodo === "mes_passado")
    return {
      inicio: new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1),
      fim: new Date(hoje.getFullYear(), hoje.getMonth(), 1),
    };
  const dias = Number(periodo);
  return { inicio: new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - dias + 1), fim: amanha };
}

function diasDesde(data: Date) {
  return Math.floor((Date.now() - data.getTime()) / 86_400_000);
}

function linkWhatsApp(telefone: string, mensagem: string) {
  let numero = telefone.replace(/\D/g, "");
  if (numero.length === 10 || numero.length === 11) numero = `55${numero}`;
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

/**
 * Estatísticas do Dashboard: serviços mais pedidos, movimento por dia/horário,
 * clientes mais frequentes e clientes sumidos.
 * Conta só atendimentos concluídos.
 */
export default function Estatisticas() {
  const [carregando, setCarregando] = useState(true);
  const [nomeBarbearia, setNomeBarbearia] = useState("");
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [marcadosFuturos, setMarcadosFuturos] = useState<Set<string>>(new Set());
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [profissionais, setProfissionais] = useState<Opcao[]>([]);
  const [servicos, setServicos] = useState<Servico[]>([]);

  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const [profissionalId, setProfissionalId] = useState("");
  const [verTodosSumidos, setVerTodosSumidos] = useState(false);

  useEffect(() => {
    carregar();
  }, []);

  async function carregar() {
    const supabase = createClient();
    const { barbearia } = await getBarbeariaDoUsuario();
    if (!barbearia) {
      setCarregando(false);
      return;
    }
    setNomeBarbearia(barbearia.nome);

    const inicioBusca = new Date();
    inicioBusca.setFullYear(inicioBusca.getFullYear() - 1);
    inicioBusca.setHours(0, 0, 0, 0);

    // O Supabase devolve no máximo 1000 linhas por consulta: busca em páginas.
    async function buscarEmPaginas<T>(
      consulta: (de: number, ate: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>
    ) {
      const todos: T[] = [];
      for (let pagina = 0; ; pagina++) {
        const { data, error } = await consulta(pagina * 1000, pagina * 1000 + 999);
        if (error) {
          console.error("Erro ao carregar estatísticas:", error);
          break;
        }
        todos.push(...((data as T[]) || []));
        if (!data || data.length < 1000) break;
      }
      return todos;
    }

    const idBarbearia = barbearia.id;
    const [lista, listaClientes, respProfissionais, respServicos] = await Promise.all([
      buscarEmPaginas<AgendamentoBruto>((de, ate) =>
        supabase
          .from("agendamentos")
          .select("id, data_hora, status, cliente_id, profissional_id, servico_id")
          .eq("barbearia_id", idBarbearia)
          .gte("data_hora", inicioBusca.toISOString())
          .order("data_hora", { ascending: true })
          .order("id", { ascending: true })
          .range(de, ate)
      ),
      buscarEmPaginas<Cliente>((de, ate) =>
        supabase
          .from("clientes")
          .select("id, nome, telefone")
          .eq("barbearia_id", idBarbearia)
          .order("id", { ascending: true })
          .range(de, ate)
      ),
      supabase.from("profissionais").select("id, nome").eq("barbearia_id", idBarbearia).order("nome"),
      supabase.from("servicos").select("id, nome, preco").eq("barbearia_id", idBarbearia),
    ]);

    const agora = new Date();
    const concluidos = lista.filter((item) => normalizarStatus(item.status) === "concluido");

    // Clientes que já têm horário marcado (não contam como sumidos).
    const futuros = new Set(
      lista
        .filter(
          (item) =>
            item.cliente_id &&
            new Date(item.data_hora) >= agora &&
            ["agendado", "confirmado"].includes(normalizarStatus(item.status))
        )
        .map((item) => item.cliente_id as string)
    );

    // Serviços de cada atendimento (um atendimento pode ter vários).
    const servicosPorAgendamento = new Map<string, string[]>();
    const ids = concluidos.map((item) => item.id);
    for (let i = 0; i < ids.length; i += 150) {
      const { data, error } = await supabase
        .from("agendamento_servicos")
        .select("agendamento_id, servico_id")
        .in("agendamento_id", ids.slice(i, i + 150));
      if (error) {
        console.error("Erro ao carregar serviços dos atendimentos:", error);
        break;
      }
      for (const linha of data || []) {
        const atual = servicosPorAgendamento.get(linha.agendamento_id) ?? [];
        atual.push(linha.servico_id);
        servicosPorAgendamento.set(linha.agendamento_id, atual);
      }
    }

    setAtendimentos(
      concluidos.map((item) => ({
        id: item.id,
        data: new Date(item.data_hora),
        clienteId: item.cliente_id,
        profissionalId: item.profissional_id,
        servicos: servicosPorAgendamento.get(item.id) ?? (item.servico_id ? [item.servico_id] : []),
      }))
    );
    setMarcadosFuturos(futuros);
    setClientes(listaClientes);
    setProfissionais(respProfissionais.data || []);
    setServicos((respServicos.data as Servico[]) || []);
    setCarregando(false);
  }

  // Cálculos ---------------------------------------------------------------------

  const mapaClientes = useMemo(() => new Map(clientes.map((cliente) => [cliente.id, cliente])), [clientes]);

  const doProfissional = useMemo(
    () => atendimentos.filter((item) => !profissionalId || item.profissionalId === profissionalId),
    [atendimentos, profissionalId]
  );

  const noPeriodo = useMemo(() => {
    const { inicio, fim } = intervalo(periodo);
    return doProfissional.filter((item) => item.data >= inicio && item.data < fim);
  }, [doProfissional, periodo]);

  const rankingServicos = useMemo(() => {
    const mapa = new Map<string, { nome: string; quantidade: number; valor: number }>();
    for (const atendimento of noPeriodo) {
      for (const servicoId of atendimento.servicos) {
        const servico = servicos.find((item) => item.id === servicoId);
        const atual = mapa.get(servicoId) ?? { nome: servico?.nome ?? "Serviço removido", quantidade: 0, valor: 0 };
        atual.quantidade += 1;
        atual.valor += Number(servico?.preco ?? 0);
        mapa.set(servicoId, atual);
      }
    }
    return [...mapa.values()].sort((a, b) => b.quantidade - a.quantidade || b.valor - a.valor);
  }, [noPeriodo, servicos]);

  const porDiaSemana = useMemo(() => {
    const contagem = Array(7).fill(0) as number[];
    for (const atendimento of noPeriodo) contagem[atendimento.data.getDay()] += 1;
    return ORDEM_SEMANA.map((dia) => ({ nome: DIAS_SEMANA[dia], quantidade: contagem[dia] }));
  }, [noPeriodo]);

  const porHorario = useMemo(() => {
    const contagem = new Map<number, number>();
    for (const atendimento of noPeriodo) {
      const hora = atendimento.data.getHours();
      contagem.set(hora, (contagem.get(hora) ?? 0) + 1);
    }
    const horas = [...contagem.keys()];
    if (horas.length === 0) return [];
    const primeira = Math.min(8, ...horas);
    const ultima = Math.max(19, ...horas);
    return Array.from({ length: ultima - primeira + 1 }, (_, i) => ({
      hora: primeira + i,
      quantidade: contagem.get(primeira + i) ?? 0,
    }));
  }, [noPeriodo]);

  const clientesFrequentes = useMemo(() => {
    const mapa = new Map<string, { visitas: number; ultima: Date }>();
    for (const atendimento of noPeriodo) {
      if (!atendimento.clienteId) continue;
      const atual = mapa.get(atendimento.clienteId) ?? { visitas: 0, ultima: atendimento.data };
      atual.visitas += 1;
      if (atendimento.data > atual.ultima) atual.ultima = atendimento.data;
      mapa.set(atendimento.clienteId, atual);
    }
    return [...mapa.entries()]
      .map(([id, dados]) => ({ cliente: mapaClientes.get(id), ...dados }))
      .filter((item) => item.cliente)
      .sort((a, b) => b.visitas - a.visitas || b.ultima.getTime() - a.ultima.getTime())
      .slice(0, 5);
  }, [noPeriodo, mapaClientes]);

  // Sumidos: não depende do período; olha a última visita de cada cliente.
  const clientesSumidos = useMemo(() => {
    const ultimaVisita = new Map<string, { data: Date; visitas: number }>();
    for (const atendimento of doProfissional) {
      if (!atendimento.clienteId) continue;
      const atual = ultimaVisita.get(atendimento.clienteId) ?? { data: atendimento.data, visitas: 0 };
      atual.visitas += 1;
      if (atendimento.data > atual.data) atual.data = atendimento.data;
      ultimaVisita.set(atendimento.clienteId, atual);
    }
    return [...ultimaVisita.entries()]
      .map(([id, dados]) => ({ cliente: mapaClientes.get(id), dias: diasDesde(dados.data), ...dados }))
      .filter((item) => item.cliente && item.dias >= DIAS_SUMIDO && !marcadosFuturos.has(item.cliente.id))
      .sort((a, b) => b.visitas - a.visitas || a.dias - b.dias);
  }, [doProfissional, mapaClientes, marcadosFuturos]);

  if (carregando) {
    return (
      <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-10 text-center text-sm text-zinc-500">
        Carregando estatísticas...
      </section>
    );
  }

  const maiorServico = Math.max(...rankingServicos.map((item) => item.quantidade), 1);
  const maiorDia = Math.max(...porDiaSemana.map((item) => item.quantidade), 1);
  const maiorHora = Math.max(...porHorario.map((item) => item.quantidade), 1);
  const diaMaisCheio = porDiaSemana.reduce((a, b) => (b.quantidade > a.quantidade ? b : a));
  const diasComMovimento = porDiaSemana.filter((item) => item.quantidade > 0);
  const diaMaisFraco = diasComMovimento.length
    ? diasComMovimento.reduce((a, b) => (b.quantidade < a.quantidade ? b : a))
    : null;
  const horaMaisCheia = porHorario.length ? porHorario.reduce((a, b) => (b.quantidade > a.quantidade ? b : a)) : null;
  const sumidosVisiveis = verTodosSumidos ? clientesSumidos : clientesSumidos.slice(0, 6);
  const nomeProfissional = profissionais.find((p) => p.id === profissionalId)?.nome;

  return (
    <section className="mt-6">
      {/* CABEÇALHO + FILTROS */}
      <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold">Estatísticas</h3>
          <p className="mt-1 text-sm text-zinc-500">
            {nomeProfissional ? `Atendimentos de ${nomeProfissional}` : "Atendimentos da barbearia toda"} •{" "}
            {noPeriodo.length} concluído(s) no período
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="flex gap-1 overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-900 p-1">
            {PERIODOS.map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => setPeriodo(item.value)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                  periodo === item.value ? "bg-white text-black" : "text-zinc-400 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          {profissionais.length > 0 && (
            <select
              value={profissionalId}
              onChange={(e) => setProfissionalId(e.target.value)}
              className="rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-sm outline-none focus:border-zinc-600"
            >
              <option value="">Todos os profissionais</option>
              {profissionais.map((profissional) => (
                <option key={profissional.id} value={profissional.id}>
                  {profissional.nome}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* SERVIÇOS MAIS PEDIDOS */}
        <Painel titulo="Serviços mais pedidos" subtitulo="Quantas vezes cada serviço foi feito e quanto rendeu">
          {rankingServicos.length === 0 ? (
            <Vazio>Nenhum atendimento concluído neste período.</Vazio>
          ) : (
            <ol className="space-y-4">
              {rankingServicos.slice(0, 8).map((servico, indice) => (
                <li key={servico.nome + indice}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                    <span className="flex min-w-0 items-baseline gap-2">
                      <span className="w-5 shrink-0 text-xs font-bold text-zinc-500">{indice + 1}º</span>
                      <span className="truncate font-medium">{servico.nome}</span>
                    </span>
                    <span className="shrink-0 text-zinc-400">
                      <span className="font-semibold text-white">{servico.quantidade}x</span> •{" "}
                      {formatarMoeda(servico.valor)}
                    </span>
                  </div>
                  <Barra proporcao={servico.quantidade / maiorServico} destaque={indice === 0} />
                </li>
              ))}
            </ol>
          )}
        </Painel>

        {/* MOVIMENTO */}
        <Painel titulo="Dias e horários mais movimentados" subtitulo="Para montar a escala e criar promoções">
          {noPeriodo.length === 0 ? (
            <Vazio>Nenhum atendimento concluído neste período.</Vazio>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-7 gap-2">
                {porDiaSemana.map((dia) => (
                  <div key={dia.nome} className="flex flex-col items-center gap-1.5">
                    <div className="flex h-24 w-full items-end overflow-hidden rounded-lg bg-zinc-950">
                      <div
                        className={`w-full rounded-t-md ${dia === diaMaisCheio ? "bg-white" : "bg-zinc-600"}`}
                        style={{ height: `${dia.quantidade ? Math.max((dia.quantidade / maiorDia) * 100, 6) : 0}%` }}
                      />
                    </div>
                    <span className="text-xs text-zinc-400">{dia.nome}</span>
                    <span className="text-xs font-semibold">{dia.quantidade}</span>
                  </div>
                ))}
              </div>

              <div>
                <p className="mb-2 text-xs text-zinc-500">Por horário</p>
                <div className="flex gap-1">
                  {porHorario.map((item) => (
                    <div key={item.hora} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                      <div
                        title={`${item.hora}h: ${item.quantidade} atendimento(s)`}
                        className="h-8 w-full rounded"
                        style={{
                          backgroundColor:
                            item.quantidade === 0
                              ? "rgb(39 39 42)"
                              : `rgba(255,255,255,${0.15 + 0.85 * (item.quantidade / maiorHora)})`,
                        }}
                      />
                      <span className="text-[10px] text-zinc-500">{item.hora}h</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 text-sm sm:grid-cols-3">
                <Destaque rotulo="Dia mais cheio" valor={diaMaisCheio.quantidade ? diaMaisCheio.nome : "—"} />
                <Destaque rotulo="Dia mais fraco" valor={diaMaisFraco?.nome ?? "—"} />
                <Destaque rotulo="Horário de pico" valor={horaMaisCheia ? `${horaMaisCheia.hora}h` : "—"} />
              </div>
            </div>
          )}
        </Painel>

        {/* CLIENTES FREQUENTES */}
        <Painel titulo="Clientes mais frequentes" subtitulo="Bons candidatos a um mimo ou desconto de fidelidade">
          {clientesFrequentes.length === 0 ? (
            <Vazio>Nenhum cliente cadastrado atendido neste período.</Vazio>
          ) : (
            <ol className="divide-y divide-zinc-800">
              {clientesFrequentes.map((item, indice) => (
                <li key={item.cliente!.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        indice === 0 ? "bg-white text-black" : "bg-zinc-800 text-zinc-300"
                      }`}
                    >
                      {indice + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium">{item.cliente!.nome}</p>
                      <p className="text-xs text-zinc-500">
                        Última vez em {item.ultima.toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-sm font-semibold">{item.visitas} visita(s)</span>
                </li>
              ))}
            </ol>
          )}
        </Painel>

        {/* CLIENTES SUMIDOS */}
        <Painel
          titulo={`Clientes sumidos${clientesSumidos.length ? ` (${clientesSumidos.length})` : ""}`}
          subtitulo={`Sem aparecer há ${DIAS_SUMIDO}+ dias e sem horário marcado. Chame no WhatsApp!`}
        >
          {clientesSumidos.length === 0 ? (
            <Vazio>Ninguém sumido. Todos os clientes vieram nos últimos {DIAS_SUMIDO} dias ou já têm horário.</Vazio>
          ) : (
            <>
              <ul className="divide-y divide-zinc-800">
                {sumidosVisiveis.map((item) => {
                  const cliente = item.cliente!;
                  const primeiroNome = cliente.nome.split(" ")[0];
                  const mensagem = `Oi, ${primeiroNome}! Tudo bem? Aqui é da ${nomeBarbearia}. Faz um tempinho que você não aparece por aqui. Bora deixar o visual em dia? Me fala o melhor dia e horário que eu já reservo pra você!`;
                  return (
                    <li key={cliente.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{cliente.nome}</p>
                        <p className="text-xs text-zinc-500">
                          Há <span className={item.dias >= 60 ? "text-red-400" : "text-yellow-400"}>{item.dias} dias</span>{" "}
                          • {item.visitas} visita(s) no último ano
                        </p>
                      </div>
                      {cliente.telefone ? (
                        <a
                          href={linkWhatsApp(cliente.telefone, mensagem)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="shrink-0 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-400"
                        >
                          Chamar
                        </a>
                      ) : (
                        <span className="shrink-0 text-xs text-zinc-600">sem telefone</span>
                      )}
                    </li>
                  );
                })}
              </ul>
              {clientesSumidos.length > 6 && (
                <button
                  type="button"
                  onClick={() => setVerTodosSumidos((valor) => !valor)}
                  className="mt-3 w-full rounded-lg border border-zinc-800 py-2 text-sm text-zinc-400 hover:bg-zinc-800 hover:text-white"
                >
                  {verTodosSumidos ? "Mostrar menos" : `Ver todos (${clientesSumidos.length})`}
                </button>
              )}
            </>
          )}
        </Painel>
      </div>
    </section>
  );
}

function Painel({ titulo, subtitulo, children }: { titulo: string; subtitulo: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900">
      <div className="border-b border-zinc-800 p-5 sm:p-6">
        <h3 className="text-lg font-semibold">{titulo}</h3>
        <p className="mt-1 text-sm text-zinc-500">{subtitulo}</p>
      </div>
      <div className="p-5 sm:p-6">{children}</div>
    </div>
  );
}

function Barra({ proporcao, destaque }: { proporcao: number; destaque?: boolean }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
      <div
        className={`h-full rounded-full ${destaque ? "bg-white" : "bg-zinc-500"}`}
        style={{ width: `${Math.max(proporcao * 100, 4)}%` }}
      />
    </div>
  );
}

function Destaque({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="rounded-xl bg-zinc-950 p-3">
      <p className="text-xs text-zinc-500">{rotulo}</p>
      <p className="mt-0.5 font-semibold">{valor}</p>
    </div>
  );
}

function Vazio({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-zinc-500">{children}</p>;
}
