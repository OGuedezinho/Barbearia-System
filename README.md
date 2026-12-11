# BarberDeck

> Para colocar no ar (Supabase, e-mails, Railway), siga [docs/CONFIGURAR-PRODUCAO.md](docs/CONFIGURAR-PRODUCAO.md).

Sistema de gestão para barbearia com Next.js, TypeScript, Tailwind CSS e Supabase.

## Rodar localmente

1. Instale Node.js 20+.
2. Crie `.env.local` na raiz usando `.env.example` como referência.
3. Execute `npm install`.
4. Execute `npm run dev`.
5. Abra `http://localhost:3000`.

## Páginas principais

| Endereço | O que é |
| --- | --- |
| `/` | Página inicial pública: apresentação, teste grátis e planos |
| `/login` | Entrar |
| `/recuperar-senha` e `/redefinir-senha` | Esqueci minha senha |
| `/auth/confirmar` | Recebe os links dos e-mails (confirmação de cadastro e de senha) |
| `/termos` e `/privacidade` | Termos de uso e Política de privacidade |
| `/cadastro` | Criar conta (`?plano=basico` guarda o plano escolhido; sem plano = teste grátis) |
| `/criar-barbearia` | Cadastro da barbearia após o primeiro login |
| `/precos` | Escolha/confirmação do plano (somente logado) |
| `/precos/pagamentos?plano=...` | Pagamento Pix do plano (somente logado) |
| `/dashboard` | Painel da barbearia (Financeiro e Planos de cortes bloqueados no plano Básico) |

Fluxo de quem escolhe um plano: `/` → `/cadastro?plano=X` → confirma o e-mail → `/login` → `/criar-barbearia` → `/precos?plano=X` → `/precos/pagamentos?plano=X`.

## Supabase

Execute no SQL Editor do Supabase, nesta ordem:

1. `supabase/final_migration.sql`
2. `supabase/assinatura_sistema.sql` (teste grátis de 7 dias e planos do sistema)
3. `supabase/limites_planos.sql` (limite de profissionais por plano)
4. `supabase/financeiro_automatico.sql` (pagamento ao concluir atendimento, renovação dos planos de cortes, comissões)
5. `supabase/financeiro_completo.sql` (saídas, contas a pagar que repetem todo mês, fiado)
6. `supabase/financeiro_plano_basico.sql` (financeiro simples no plano Básico)

Não coloque chaves secretas no GitHub.

## Liberar o plano de uma barbearia (após o pagamento)

O pagamento é feito por Pix em `/precos/pagamentos` e a liberação é manual. No SQL Editor:

```sql
-- descobrir o id
select id, nome, plano_sistema, acesso_ate from public.barbearias order by nome;

-- liberar 1 mês (basico | profissional | premium)
update public.barbearias
set plano_sistema = 'basico',
    acesso_ate = greatest(acesso_ate, now()) + interval '1 month'
where id = 'ID-DA-BARBEARIA';
```

Com o acesso vencido, o dashboard redireciona para `/precos?status=expirado`.

## Recursos integrados nesta versão

- Autenticação Supabase.
- Multi-barbearia com dono e membros.
- Dashboard.
- Agenda semanal com arrastar e soltar.
- Atendimento avulso ou pelo plano.
- Desconto de utilização de plano por serviço.
- Estorno do uso do plano ao cancelar/excluir atendimento.
- Clientes com indicador de última presença.
- Profissionais.
- Financeiro.
- Planos e assinaturas.
- Mensagem personalizada e confirmação por WhatsApp via `wa.me`.
- Separação por `barbearia_id` e RLS.
- Página de planos do sistema com pagamento Pix, teste grátis de 7 dias e bloqueio ao vencer.
- Financeiro automático: ao concluir um atendimento o barbeiro informa valor e forma de pagamento e o lançamento é feito sozinho; cancelar estorna; cobranças de planos de cortes pagas entram no financeiro, renovam o plano e geram a próxima cobrança; produção e comissão por profissional.
