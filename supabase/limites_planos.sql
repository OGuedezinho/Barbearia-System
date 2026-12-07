-- BarberDeck: limites de cada plano do sistema
-- Execute no SQL Editor do Supabase DEPOIS do assinatura_sistema.sql.
--
--   Profissionais ativos:  teste = ilimitado | basico = 1 | profissional = 5 | premium = ilimitado
--   Financeiro e Planos de cortes: bloqueados no plano basico (controle feito no site).

create or replace function public.limite_profissionais_plano(p_plano text)
returns integer
language sql
immutable
as $$
  select case p_plano
    when 'basico' then 1
    when 'profissional' then 5
    else null -- teste e premium: sem limite
  end;
$$;

create or replace function public.verificar_limite_profissionais()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_plano text;
  v_limite integer;
  v_ativos integer;
begin
  -- Só importa quando o profissional fica ativo.
  if not coalesce(new.ativo, true) then
    return new;
  end if;

  if tg_op = 'UPDATE' and coalesce(old.ativo, true) then
    return new; -- já era ativo: não muda a contagem
  end if;

  select plano_sistema into v_plano from public.barbearias where id = new.barbearia_id;
  v_limite := public.limite_profissionais_plano(v_plano);

  if v_limite is null then
    return new;
  end if;

  select count(*) into v_ativos
  from public.profissionais
  where barbearia_id = new.barbearia_id
    and coalesce(ativo, true)
    and id is distinct from new.id;

  if v_ativos >= v_limite then
    raise exception 'Seu plano permite até % profissional(is) ativo(s). Desative um profissional ou mude de plano para adicionar mais.', v_limite
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_limite_profissionais on public.profissionais;
create trigger trg_limite_profissionais
before insert or update of ativo on public.profissionais
for each row execute function public.verificar_limite_profissionais();
