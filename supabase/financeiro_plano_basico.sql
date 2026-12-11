-- BarberDeck: financeiro simples no plano Básico
-- Execute no SQL Editor do Supabase DEPOIS do financeiro_completo.sql.
--
-- O plano Básico passa a ter o financeiro simples (entradas, saídas pagas, fiado e extrato).
-- Contas a pagar (pendentes) e contas que repetem todo mês ficam só nos planos
-- Profissional e Premium (e no teste grátis).

create or replace function public.barbearia_tem_financeiro_completo(p_barbearia_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select b.plano_sistema <> 'basico' from public.barbearias b where b.id = p_barbearia_id),
    false
  );
$$;

grant execute on function public.barbearia_tem_financeiro_completo(uuid) to authenticated;

-- Regras de acesso às saídas (só o dono; no Básico, sem contas a pagar) ----------------

drop policy if exists "despesas_dono" on public.despesas;
drop policy if exists "despesas_select" on public.despesas;
drop policy if exists "despesas_insert" on public.despesas;
drop policy if exists "despesas_update" on public.despesas;
drop policy if exists "despesas_delete" on public.despesas;

create policy "despesas_select" on public.despesas for select to authenticated
using (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
);

create policy "despesas_delete" on public.despesas for delete to authenticated
using (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
);

create policy "despesas_insert" on public.despesas for insert to authenticated
with check (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
  and (
    public.barbearia_tem_financeiro_completo(despesas.barbearia_id)
    or (despesas.status <> 'pendente' and not despesas.recorrente)
  )
);

-- No Básico dá para editar e pagar o que já existe, mas não deixar uma conta "a pagar".
create policy "despesas_update" on public.despesas for update to authenticated
using (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
)
with check (
  exists (select 1 from public.barbearias b where b.id = despesas.barbearia_id and b.owner_id = auth.uid())
  and (
    public.barbearia_tem_financeiro_completo(despesas.barbearia_id)
    or despesas.status <> 'pendente'
  )
);

-- Contas que repetem: no Básico, pagar a conta não cria a do mês seguinte -------------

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

  if not public.barbearia_tem_financeiro_completo(new.barbearia_id) then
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

notify pgrst, 'reload schema';
