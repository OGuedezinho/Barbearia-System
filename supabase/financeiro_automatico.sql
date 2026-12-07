-- BarberDeck: financeiro automático
-- Execute no SQL Editor do Supabase DEPOIS do limites_planos.sql.
--
--  1. Concluir atendimento lança o pagamento com o valor, a forma e o profissional informados.
--  2. Cancelar / excluir / reabrir um atendimento concluído cancela o pagamento lançado.
--  3. Cobrança de plano paga: lança no financeiro, renova o plano e gera a próxima cobrança.
--  4. Utilizações do plano passam a contar por período (renovou, zera).
--  5. Comissão (%) por profissional.

-- 1. Colunas --------------------------------------------------------------------

alter table public.agendamentos add column if not exists forma_pagamento text;
alter table public.agendamentos add column if not exists valor_cobrado numeric(10,2);

alter table public.profissionais
  add column if not exists comissao_percentual numeric(5,2) not null default 0;

alter table public.profissionais drop constraint if exists profissionais_comissao_check;
alter table public.profissionais
  add constraint profissionais_comissao_check check (comissao_percentual between 0 and 100);

-- 2. Pagamento automático do atendimento ------------------------------------------

create or replace function public.registrar_pagamento_agendamento_concluido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_valor numeric(10,2);
begin
  -- Concluiu agora: lança o pagamento (atendimentos pelo plano já foram pagos no plano).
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
        v_valor, coalesce(new.forma_pagamento, 'pix'), 'pago',
        'Atendimento' || coalesce(' — ' || nullif(trim(new.cliente_nome), ''), ''),
        'avulso', now()
      );
    end if;
  end if;

  -- Saiu de concluído (cancelado ou reaberto): cancela o pagamento lançado.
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

drop trigger if exists trg_pagamento_agendamento_concluido on public.agendamentos;
create trigger trg_pagamento_agendamento_concluido
after update of status on public.agendamentos
for each row execute function public.registrar_pagamento_agendamento_concluido();

-- Excluiu o atendimento: o pagamento fica registrado como cancelado.
create or replace function public.cancelar_pagamento_agendamento_excluido()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.pagamentos
  set status = 'cancelado'
  where agendamento_id = old.id
    and origem = 'avulso'
    and status <> 'cancelado';

  return old;
end;
$$;

drop trigger if exists trg_cancelar_pagamento_agendamento_excluido on public.agendamentos;
create trigger trg_cancelar_pagamento_agendamento_excluido
before delete on public.agendamentos
for each row execute function public.cancelar_pagamento_agendamento_excluido();

-- 3. Período dos planos de cortes -------------------------------------------------

create or replace function public.intervalo_periodicidade(p_periodicidade text)
returns interval
language sql
immutable
as $$
  select case p_periodicidade
    when 'trimestral' then interval '3 months'
    when 'semestral' then interval '6 months'
    when 'anual' then interval '1 year'
    else interval '1 month'
  end;
$$;

-- Início do período atual da assinatura (as utilizações contam a partir daqui).
create or replace function public.inicio_periodo_assinatura(p_assinatura_id uuid)
returns timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select case
    when a.data_vencimento is null then '-infinity'::timestamptz
    else (a.data_vencimento - public.intervalo_periodicidade(p.periodicidade))::timestamptz
  end
  from public.assinaturas_planos a
  join public.planos p on p.id = a.plano_id
  where a.id = p_assinatura_id;
$$;

grant execute on function public.inicio_periodo_assinatura(uuid) to authenticated;

-- 4. Utilizações do plano contadas por período ------------------------------------

create or replace function public.registrar_uso_plano(p_assinatura_id uuid, p_agendamento_id uuid, p_servico_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assinatura public.assinaturas_planos%rowtype;
  v_limite integer;
  v_usado integer;
  v_barbearia_id uuid;
  v_uso_id uuid;
begin
  select * into v_assinatura from public.assinaturas_planos where id = p_assinatura_id for update;
  if not found then raise exception 'Assinatura não encontrada.'; end if;

  if not exists (
    select 1 from public.barbearias b
    where b.id = v_assinatura.barbearia_id
      and (b.owner_id = auth.uid() or public.usuario_membro_barbearia(b.id, auth.uid()))
  ) then
    raise exception 'Sem permissão para usar esta assinatura.';
  end if;

  if v_assinatura.status not in ('ativo', 'vencendo') then raise exception 'A assinatura não está ativa.'; end if;
  if v_assinatura.data_vencimento is not null and v_assinatura.data_vencimento < current_date then
    raise exception 'O plano do cliente está vencido. Registre o pagamento da cobrança para renovar.';
  end if;

  select quantidade into v_limite from public.plano_servicos
  where plano_id = v_assinatura.plano_id and servico_id = p_servico_id;
  if v_limite is null then raise exception 'Este serviço não faz parte do plano.'; end if;

  select coalesce(sum(quantidade), 0) into v_usado
  from public.usos_planos
  where assinatura_id = p_assinatura_id
    and servico_id = p_servico_id
    and usado_em >= public.inicio_periodo_assinatura(p_assinatura_id);

  if v_usado >= v_limite then raise exception 'Não há mais utilizações disponíveis para este serviço neste período.'; end if;

  select barbearia_id into v_barbearia_id from public.agendamentos where id = p_agendamento_id;
  if v_barbearia_id is distinct from v_assinatura.barbearia_id then
    raise exception 'Agendamento e assinatura pertencem a barbearias diferentes.';
  end if;

  insert into public.usos_planos (barbearia_id, assinatura_id, plano_id, cliente_id, agendamento_id, servico_id, quantidade)
  values (v_assinatura.barbearia_id, v_assinatura.id, v_assinatura.plano_id, v_assinatura.cliente_id, p_agendamento_id, p_servico_id, 1)
  on conflict (agendamento_id, servico_id) do nothing
  returning id into v_uso_id;

  return v_uso_id;
end;
$$;

grant execute on function public.registrar_uso_plano(uuid, uuid, uuid) to authenticated;

create or replace function public.obter_usos_plano(p_assinatura_id uuid)
returns table(servico_id uuid, servico_nome text, quantidade_total integer, quantidade_usada integer, quantidade_restante integer)
language sql
security definer
set search_path = public
stable
as $$
  select ps.servico_id, s.nome, ps.quantidade::integer,
    coalesce(sum(up.quantidade)::integer, 0),
    greatest(0, ps.quantidade::integer - coalesce(sum(up.quantidade)::integer, 0))
  from public.plano_servicos ps
  join public.servicos s on s.id = ps.servico_id
  left join public.usos_planos up
    on up.servico_id = ps.servico_id
   and up.assinatura_id = p_assinatura_id
   and up.usado_em >= public.inicio_periodo_assinatura(p_assinatura_id)
  where ps.plano_id = (select ap.plano_id from public.assinaturas_planos ap where ap.id = p_assinatura_id)
  group by ps.servico_id, s.nome, ps.quantidade
  order by s.nome;
$$;

grant execute on function public.obter_usos_plano(uuid) to authenticated;

-- 5. Pagar cobrança de plano: lança no financeiro, renova e gera a próxima ----------

create or replace function public.pagar_cobranca_plano(p_cobranca_id uuid, p_forma_pagamento text default 'pix')
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_cobranca public.cobrancas_planos%rowtype;
  v_assinatura public.assinaturas_planos%rowtype;
  v_plano public.planos%rowtype;
  v_pagas integer;
  v_novo_vencimento date;
  v_proxima_id uuid;
begin
  select * into v_cobranca from public.cobrancas_planos where id = p_cobranca_id for update;
  if not found then raise exception 'Cobrança não encontrada.'; end if;

  if not exists (
    select 1 from public.barbearias b
    where b.id = v_cobranca.barbearia_id
      and (b.owner_id = auth.uid() or public.usuario_membro_barbearia(b.id, auth.uid()))
  ) then
    raise exception 'Sem permissão para esta cobrança.';
  end if;

  if v_cobranca.status = 'pago' then raise exception 'Esta cobrança já foi paga.'; end if;
  if v_cobranca.status = 'cancelado' then raise exception 'Esta cobrança foi cancelada.'; end if;

  select * into v_assinatura from public.assinaturas_planos where id = v_cobranca.assinatura_id for update;
  select * into v_plano from public.planos where id = v_assinatura.plano_id;

  -- 1) Marca a cobrança como paga.
  update public.cobrancas_planos
  set status = 'pago', data_pagamento = now(), forma_pagamento = coalesce(p_forma_pagamento, 'pix')
  where id = p_cobranca_id;

  -- 2) Lança no financeiro.
  insert into public.pagamentos (
    barbearia_id, cliente_id, valor, forma_pagamento, status, descricao,
    origem, assinatura_plano_id, plano_id, data_pagamento
  ) values (
    v_cobranca.barbearia_id, v_cobranca.cliente_id, v_cobranca.valor,
    coalesce(p_forma_pagamento, 'pix'), 'pago',
    'Plano ' || coalesce(v_plano.nome, ''),
    'plano', v_assinatura.id, v_assinatura.plano_id, now()
  );

  -- 3) Renova: cada cobrança paga cobre um período a partir da data de início.
  select count(*) into v_pagas
  from public.cobrancas_planos
  where assinatura_id = v_assinatura.id and status = 'pago';

  v_novo_vencimento := (
    v_assinatura.data_inicio + public.intervalo_periodicidade(v_plano.periodicidade) * v_pagas
  )::date;

  update public.assinaturas_planos
  set data_vencimento = greatest(coalesce(data_vencimento, v_novo_vencimento), v_novo_vencimento),
      status = 'ativo'
  where id = v_assinatura.id;

  -- 4) Gera a próxima cobrança (vence quando termina o período pago).
  if not exists (
    select 1 from public.cobrancas_planos
    where assinatura_id = v_assinatura.id and status in ('pendente', 'atrasado')
  ) then
    insert into public.cobrancas_planos (
      assinatura_id, barbearia_id, cliente_id, plano_id, valor, data_vencimento, status, descricao
    ) values (
      v_assinatura.id, v_assinatura.barbearia_id, v_assinatura.cliente_id, v_assinatura.plano_id,
      v_assinatura.valor,
      greatest(coalesce(
        (select data_vencimento from public.assinaturas_planos where id = v_assinatura.id),
        v_novo_vencimento
      ), v_novo_vencimento),
      'pendente',
      'Cobrança do plano ' || coalesce(v_plano.nome, '')
    )
    returning id into v_proxima_id;
  end if;

  return v_proxima_id;
end;
$$;

grant execute on function public.pagar_cobranca_plano(uuid, text) to authenticated;
