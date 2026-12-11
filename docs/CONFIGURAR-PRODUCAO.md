# Colocar o BarberDeck no ar — passo a passo

Faça na ordem. Onde aparecer `SEU-SITE.up.railway.app`, use o endereço real do site no Railway
(Railway → seu projeto → serviço → **Settings → Networking → Public Networking**).

---

## 1. Rodar os scripts novos (Supabase)

Rode **um de cada vez, nesta ordem**, cada um numa consulta nova:

1. `supabase/limites_planos.sql`
2. `supabase/financeiro_automatico.sql`
3. `supabase/financeiro_completo.sql`
4. `supabase/financeiro_plano_basico.sql`

Para cada um: Supabase → **SQL Editor** → **+** (consulta nova) → abra o arquivo no VS Code, copie tudo
(Ctrl+A, Ctrl+C), cole no editor e clique em **Run**. Deve aparecer **Success. No rows returned**.

> **Importante:** rode todos **antes** de publicar a nova versão (passo 5) e antes de testar no
> localhost. A agenda e a tela de profissionais já usam as colunas novas e dão erro sem elas.
>
> Ordem completa para um banco novo: `final_migration.sql` → `assinatura_sistema.sql` →
> `limites_planos.sql` → `financeiro_automatico.sql` → `financeiro_completo.sql` →
> `financeiro_plano_basico.sql`.

---

## 2. Endereços do site (Supabase)

Sem isso, os links dos e-mails levam para `localhost` e não abrem para o cliente.

1. Supabase → **Authentication** → **URL Configuration**.
2. **Site URL**: `https://SEU-SITE.up.railway.app` → **Save**.
3. **Redirect URLs** → **Add URL**, adicione as duas:
   - `https://SEU-SITE.up.railway.app/**`
   - `http://localhost:3000/**` (para continuar testando no computador)
4. **Save**.

---

## 3. Envio de e-mails (Brevo, grátis)

O envio de e-mails embutido do Supabase permite pouquíssimos e-mails por hora e serve só para
testes. Com clientes de verdade, as confirmações de cadastro param de chegar. O Brevo envia até
300 e-mails por dia no plano grátis e **não exige domínio próprio**.

### 3.1 Criar a conta e pegar os dados SMTP
1. Crie uma conta em **brevo.com** (plano Free).
2. Menu do seu nome (canto superior direito) → **Senders, Domains & Dedicated IPs** → **Senders** →
   **Add a sender**: nome `BarberDeck`, e-mail que você usa (ex.: seu Gmail). Confirme o e-mail que
   o Brevo enviar.
3. Menu do seu nome → **SMTP & API** → aba **SMTP** → **Generate a new SMTP key**. Anote:
   - **SMTP Server**: `smtp-relay.brevo.com`
   - **Port**: `587`
   - **Login**: o login que aparece na tela (algo como `xxxx@smtp-brevo.com`)
   - **SMTP key**: a chave gerada (só aparece uma vez)

### 3.2 Configurar no Supabase
1. Supabase → **Authentication** → **Emails** → aba **SMTP Settings** → ative **Enable custom SMTP**.
2. Preencha:
   - **Sender email**: o mesmo e-mail cadastrado como sender no Brevo
   - **Sender name**: `BarberDeck`
   - **Host**: `smtp-relay.brevo.com`
   - **Port**: `587`
   - **Username**: o Login do Brevo
   - **Password**: a SMTP key
3. **Save**.
4. Ainda em Authentication, abra **Rate Limits** e confira **Rate limit for sending emails**:
   coloque algo como `30` por hora.

---

## 4. E-mails em português (Supabase)

Supabase → **Authentication** → **Emails** → aba **Templates**.

### Confirm signup
- **Subject**: `Confirme seu cadastro no BarberDeck`
- **Body** (aba Source):

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#18181b">
  <h2 style="margin:0 0 16px">Bem-vindo ao BarberDeck!</h2>
  <p>Falta só confirmar seu e-mail para começar a usar o sistema.</p>
  <p style="margin:28px 0">
    <a href="{{ .ConfirmationURL }}"
       style="background:#09090b;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:bold">
      Confirmar meu e-mail
    </a>
  </p>
  <p style="color:#71717a;font-size:13px">Se você não criou uma conta no BarberDeck, ignore este e-mail.</p>
</div>
```

### Reset Password
- **Subject**: `Redefinir sua senha do BarberDeck`
- **Body**:

```html
<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:24px;color:#18181b">
  <h2 style="margin:0 0 16px">Redefinir senha</h2>
  <p>Recebemos um pedido para criar uma nova senha para sua conta.</p>
  <p style="margin:28px 0">
    <a href="{{ .ConfirmationURL }}"
       style="background:#09090b;color:#fff;padding:14px 22px;border-radius:8px;text-decoration:none;font-weight:bold">
      Criar nova senha
    </a>
  </p>
  <p style="color:#71717a;font-size:13px">Se não foi você, ignore este e-mail. Sua senha atual continua valendo.</p>
</div>
```

Clique em **Save changes** em cada um.

---

## 5. Publicar a nova versão (Railway)

1. Railway → serviço → **Variables** → **New Variable**: nome `NEXT_PUBLIC_SITE_URL`, valor
   `https://SEU-SITE.up.railway.app` (ou seu domínio próprio, se tiver). É o endereço usado na
   imagem que aparece ao compartilhar o link no WhatsApp.
2. Envie as alterações para o GitHub (`git push`). O Railway publica sozinho a nova versão.

---

## 6. Teste final (celular, sem estar logado)

1. Abra o site → clique em um plano → crie uma conta com um e-mail de teste.
2. O e-mail de confirmação chega em português? O link abre o site (não `localhost`)?
3. Cadastre a barbearia → a tela de planos aparece com o plano marcado → pagamento abre o Pix.
4. No login, teste **Esqueci minha senha** do começo ao fim.
5. Mande o link do site para você mesmo no WhatsApp: deve aparecer a imagem com a logo.

---

## 7. Google Analytics (opcional)

O site já tem o aviso de cookies (LGPD). O Analytics só é carregado se o visitante clicar em
**Aceitar**. Enquanto o ID não estiver configurado, o aviso nem aparece.

1. Acesse **analytics.google.com** com sua conta Google → **Começar a medir**.
2. Crie a **conta** (ex.: `BarberDeck`) e a **propriedade** (fuso: Brasil, moeda: Real).
3. Em **Fluxo de dados**, escolha **Web**, coloque o endereço do site
   (`https://SEU-SITE.up.railway.app`) e o nome `BarberDeck`.
4. Copie o **ID da métrica**, que começa com `G-` (ex.: `G-AB12CD34EF`).
5. Railway → serviço → **Variables** → **New Variable**: nome `NEXT_PUBLIC_GA_ID`, valor = o ID.
   O Railway publica de novo sozinho.
6. Para testar no computador, coloque a mesma linha no `.env.local`
   (`NEXT_PUBLIC_GA_ID=G-AB12CD34EF`) e reinicie o `npm run dev`.

Para conferir: abra o site, clique em **Aceitar** e, no Analytics, veja **Relatórios → Tempo real**.
Para mudar a escolha depois: link **Preferências de cookies** no rodapé da página inicial ou na
Política de privacidade.

---

## Bom saber

- **Supabase grátis pausa** projetos sem nenhum acesso por 7 dias. Com clientes usando, não acontece;
  mas, quando o faturamento permitir, o plano Pro (US$ 25/mês) também inclui backup diário.
- **Liberar pagamento**: veja a seção "Liberar o plano de uma barbearia" no `README.md`.
