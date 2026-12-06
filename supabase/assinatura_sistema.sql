-- Barber System: assinatura do sistema (teste grátis de 7 dias + planos pagos)
-- Execute no SQL Editor do Supabase DEPOIS do final_migration.sql.
--
-- COMO LIBERAR UM PAGAMENTO (manual, pelo SQL Editor):
--
--   update public.barbearias
--   set plano_sistema = 'basico',            -- basico | profissional | premium
--       acesso_ate    = greatest(acesso_ate, now()) + interval '1 month'
--   where id = 'ID-DA-BARBEARIA';
--
-- Para achar o ID:  select id, nome, plano_sistema, acesso_ate from public.barbearias order by nome;

-- 1. Colunas -----------------------------------------------------------------

alter table public.barbearias
  add column if not exists plano_sistema text not null default 'teste';

alter table public.barbearias
  add column if not exists acesso_ate timestamptz;

alter table public.barbearias
  drop constraint if exists barbearias_plano_sistema_check;

alter table public.barbearias
  add constraint barbearias_plano_sistema_check
  check (plano_sistema in ('teste', 'basico', 'profissional', 'premium'));

-- Barbearias que já existem ganham 7 dias a partir de agora (ninguém é bloqueado ao rodar este script).
update public.barbearias
set acesso_ate = now() + interval '7 days'
where acesso_ate is null;

alter table public.barbearias
  alter column acesso_ate set default (now() + interval '7 days');

alter table public.barbearias
  alter column acesso_ate set not null;

-- 2. Proteção: o app (usuário logado) não pode alterar plano nem validade ----------
-- Só o SQL Editor / service role consegue mudar essas colunas.

create or replace function public.proteger_assinatura_barbearia()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if current_user in ('authenticated', 'anon') then
    if tg_op = 'INSERT' then
      new.plano_sistema := 'teste';
      new.acesso_ate := now() + interval '7 days';
    elsif new.plano_sistema is distinct from old.plano_sistema
       or new.acesso_ate is distinct from old.acesso_ate then
      raise exception 'O plano do sistema só pode ser alterado pelo administrador do Barber System.';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_proteger_assinatura_barbearia on public.barbearias;
create trigger trg_proteger_assinatura_barbearia
before insert or update on public.barbearias
for each row execute function public.proteger_assinatura_barbearia();

-- 3. Consulta do status para o usuário logado (dono ou membro) ------------------

create or replace function public.status_assinatura_sistema()
returns table (
  barbearia_id uuid,
  barbearia_nome text,
  plano_sistema text,
  acesso_ate timestamptz,
  ativo boolean
)
language sql
security definer
set search_path = public
stable
as $$
  select b.id, b.nome, b.plano_sistema, b.acesso_ate, b.acesso_ate > now()
  from public.barbearias b
  where b.owner_id = auth.uid()
     or public.usuario_membro_barbearia(b.id, auth.uid())
  order by (b.owner_id = auth.uid()) desc
  limit 1;
$$;

grant execute on function public.status_assinatura_sistema() to authenticated;
