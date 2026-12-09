-- BarberDeck: financeiro completo (entradas e saídas)
-- Execute no SQL Editor do Supabase DEPOIS do financeiro_automatico.sql.
--
--  1. Tabela de saídas (despesas, contas a pagar, comissões, vales, retiradas).
--  2. Contas fixas: ao pagar uma conta que repete todo mês, a do mês seguinte é criada sozinha.
--  3. Fiado: concluir um atendimento como "fiado" lança a entrada como pendente (a receber).
--
-- Só o dono da barbearia vê e lança saídas.

-- 1. Saídas ----------------------------------------------------------------------

create table if not exists public.despesas (
  id uuid primary key default gen_random_uuid(),
  barbearia_id uuid not null references public.barbearias(id) on delete cascade,
  descricao text not null,
  categoria text not null default 'outros',
  valor numeric(10,2) not null check (valor > 0),
  forma_pagamento text,
  status text not null default 'pago' check (status in ('pago', 'pendente', 'cancelado')),
  data_vencimento date not null default current_date,
  data_pagamento timestamptz,
  profissional_id uuid references public.profissionais(id) on delete set null,
  recorrente boolean not null default false,
  recorrencia_id uuid,
  observacao text,
  criado_em timestamptz not null default now()
);

create index if not exists idx_despesas_barbearia on public.despesas(barbearia_id);
create index if not exists idx_despesas_vencimento on public.despesas(barbearia_id, data_vencimento);
create index if not exists idx_despesas_recorrencia on public.despesas(recorrencia_id);

alter table public.despesas enable row level security;

drop policy if exists "despesas_dono" on public.despesas;
create policy "despesas_dono" on public.despesas for all to authenticated
using (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
)
with check (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
);

-- 2. Contas que repetem todo mês -----------------------------------------------------

-- A primeira conta da série vira a referência (recorrencia_id = o próprio id).
create or replace function public.preparar_despesa()
returns trigger
language plpgsql
as $$
begin
  if new.recorrente and new.recorrencia_id is null then
    new.recorrencia_id := new.id;
  end if;

  if new.status = 'pago' and new.data_pagamento is null then
    new.data_pagamento := now();
  end if;

  if new.status <> 'pago' then
    new.data_pagamento := null;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_preparar_despesa on public.despesas;
create trigger trg_preparar_despesa
before insert or update on public.despesas
for each row execute function public.preparar_despesa();

-- Pagou uma conta fixa: cria a do mês seguinte como pendente (se ainda não existir).
create or replace function public.gerar_proxima_despesa_recorrente()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inicio date;
  v_quantidade integer;
begin
  if not new.recorrente or new.recorrencia_id is null or new.status <> 'pago' then
    return new;
  end if;

  if tg_op = 'UPDATE' and old.status = 'pago' then
    return new;
  end if;

  if exists (
    select 1 from public.despesas d
    where d.recorrencia_id = new.recorrencia_id
      and d.status <> 'cancelado'
      and d.data_vencimento > new.data_vencimento
  ) then
    return new;
  end if;

  -- Calcula a partir da primeira conta da série, para o dia não "escorregar" (31 → 28 → 28...).
  select min(d.data_vencimento), count(*) into v_inicio, v_quantidade
  from public.despesas d
  where d.recorrencia_id = new.recorrencia_id;

  insert into public.despesas (
    barbearia_id, descricao, categoria, valor, forma_pagamento, status,
    data_vencimento, profissional_id, recorrente, recorrencia_id, observacao
  ) values (
    new.barbearia_id, new.descricao, new.categoria, new.valor, new.forma_pagamento, 'pendente',
    greatest(
      (v_inicio + make_interval(months => v_quantidade))::date,
      (new.data_vencimento + interval '1 month')::date
    ),
    new.profissional_id, true, new.recorrencia_id, new.observacao
  );

  return new;
end;
$$;

drop trigger if exists trg_proxima_despesa_recorrente on public.despesas;
create trigger trg_proxima_despesa_recorrente
after insert or update of status on public.despesas
for each row execute function public.gerar_proxima_despesa_recorrente();

-- 3. Fiado ao concluir atendimento ---------------------------------------------------
-- Mesmo trigger do financeiro_automatico.sql, agora com a opção "fiado" (fica a receber).

create or replace function public.registrar_pagamento_agendamento_concluido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_valor numeric(10,2);
  v_fiado boolean := coalesce(new.forma_pagamento, '') = 'fiado';
begin
  if new.status = 'concluido'
     and coalesce(old.status, '') <> 'concluido'
     and coalesce(new.origem, 'avulso') <> 'plano' then

    if new.valor_cobrado is not null then
      v_valor := new.valor_cobrado;
    else
      select coalesce(sum(s.preco), 0) into v_valor
      from public.agendamento_servicos ags
      join public.servicos s on s.id = ags.servico_id
      where ags.agendamento_id = new.id;
    end if;

    if not exists (
      select 1 from public.pagamentos p
      where p.agendamento_id = new.id and p.status <> 'cancelado'
    ) then
      insert into public.pagamentos (
        barbearia_id, agendamento_id, cliente_id, profissional_id,
        valor, forma_pagamento, status, descricao, origem, data_pagamento
      ) values (
        new.barbearia_id, new.id, new.cliente_id, new.profissional_id,
        v_valor,
        case when v_fiado then 'outro' else coalesce(new.forma_pagamento, 'pix') end,
        case when v_fiado then 'pendente' else 'pago' end,
        'Atendimento' || coalesce(' — ' || nullif(trim(new.cliente_nome), ''), '')
          || case when v_fiado then ' (fiado)' else '' end,
        'avulso', now()
      );
    end if;
  end if;

  if coalesce(old.status, '') = 'concluido' and new.status <> 'concluido' then
    update public.pagamentos
    set status = 'cancelado'
    where agendamento_id = new.id
      and origem = 'avulso'
      and status <> 'cancelado';
  end if;

  return new;
end;
$$;

notify pgrst, 'reload schema';
