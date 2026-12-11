import type { Metadata } from "next";
import Link from "next/link";
import PaginaLegal from "@/components/site/PaginaLegal";
import LinkPreferenciasCookies from "@/components/site/LinkPreferenciasCookies";
import { LINK_WHATSAPP_SUPORTE, MARCA } from "@/lib/marca";

export const metadata: Metadata = {
  title: `Política de privacidade | ${MARCA.nome}`,
};

export default function Privacidade() {
  const nome = MARCA.nome;

  return (
    <PaginaLegal titulo="Política de privacidade" atualizadoEm="11 de dezembro de 2026">
      <p>
        Esta política explica quais dados o {nome} coleta, para que são usados e quais são os seus
        direitos, de acordo com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 — LGPD).
      </p>

      <section>
        <h2>1. Dados que coletamos</h2>
        <ul>
          <li>
            <strong className="text-white">Dados da conta:</strong> nome, e-mail e senha. A senha é
            guardada de forma criptografada e ninguém da equipe tem acesso a ela.
          </li>
          <li>
            <strong className="text-white">Dados da barbearia:</strong> nome, telefone, WhatsApp,
            endereço, logo, horários e demais informações que você cadastrar.
          </li>
          <li>
            <strong className="text-white">Dados inseridos por você no sistema:</strong> clientes da
            barbearia (como nome e telefone), agendamentos, serviços, profissionais, pagamentos e
            planos.
          </li>
          <li>
            <strong className="text-white">Dados técnicos:</strong> informações necessárias para
            manter você conectado com segurança, como cookies de sessão, e — só se você permitir —
            estatísticas de visita do Google Analytics.
          </li>
        </ul>
      </section>

      <section>
        <h2>2. Para que usamos os dados</h2>
        <ul>
          <li>Criar e manter sua conta e permitir o acesso ao sistema;</li>
          <li>Prestar o serviço contratado e liberar o plano após o pagamento;</li>
          <li>Enviar e-mails essenciais, como confirmação de cadastro e recuperação de senha;</li>
          <li>Prestar suporte e comunicar mudanças importantes no serviço.</li>
        </ul>
        <p className="mt-3">
          Não vendemos dados e não os usamos para publicidade. A base legal do tratamento é a
          execução do contrato de prestação do serviço (art. 7º, V, da LGPD).
        </p>
      </section>

      <section>
        <h2>3. Dados dos clientes da sua barbearia</h2>
        <p>
          Os dados dos seus clientes são cadastrados por você. Em relação a eles, a sua barbearia é
          a controladora e o {nome} é o operador: armazenamos e processamos esses dados apenas para
          que você possa usar o sistema, sem usá-los para nenhuma outra finalidade. Cabe à
          barbearia informar seus clientes e cadastrar somente os dados necessários.
        </p>
      </section>

      <section>
        <h2>4. Com quem compartilhamos</h2>
        <p>Usamos fornecedores que ajudam a operar o sistema:</p>
        <ul>
          <li>
            <strong className="text-white">Supabase:</strong> banco de dados, autenticação e envio
            de e-mails do sistema;
          </li>
          <li>
            <strong className="text-white">Railway:</strong> hospedagem do site;
          </li>
          <li>
            <strong className="text-white">Google Analytics:</strong> estatísticas de visitas, somente
            se você aceitar os cookies de estatísticas (veja o item 7).
          </li>
        </ul>
        <p className="mt-3">
          Esses fornecedores podem armazenar dados em servidores fora do Brasil, com medidas de
          segurança adequadas. Ao clicar em botões de WhatsApp, você é levado ao aplicativo do
          WhatsApp, que segue a política de privacidade própria. Também podemos compartilhar dados
          quando exigido por lei ou ordem judicial.
        </p>
      </section>

      <section>
        <h2>5. Segurança</h2>
        <p>
          O acesso aos dados é protegido por login e por regras que impedem que uma barbearia veja
          os dados de outra. A comunicação com o site é criptografada (HTTPS).
        </p>
      </section>

      <section>
        <h2>6. Por quanto tempo guardamos</h2>
        <p>
          Os dados ficam guardados enquanto a conta existir, inclusive após o vencimento do plano,
          para que você possa voltar a usar o sistema sem perder nada. Você pode pedir a exclusão
          da conta e dos dados a qualquer momento; ela é feita em até 30 dias, exceto o que
          precisarmos manter por obrigação legal.
        </p>
      </section>

      <section id="cookies" className="scroll-mt-24">
        <h2>7. Cookies e armazenamento no navegador</h2>
        <ul>
          <li>
            <strong className="text-white">Essenciais (sempre ativos):</strong> mantêm você
            conectado, lembram a opção “Manter minha conta conectada”, o plano escolhido na página
            inicial até a contratação e a sua escolha sobre cookies. Sem eles o site não funciona.
          </li>
          <li>
            <strong className="text-white">Estatísticas (só com a sua permissão):</strong> cookies do
            Google Analytics (como <code>_ga</code>), usados para contar visitas e entender quais
            páginas são mais acessadas, de forma agregada. Eles só são ativados se você clicar em
            “Aceitar” no aviso de cookies. A base legal é o seu consentimento (art. 7º, I, da LGPD).
          </li>
        </ul>
        <p className="mt-3">
          Não usamos cookies de publicidade. Você pode mudar sua escolha a qualquer momento:{" "}
          <LinkPreferenciasCookies className="font-medium text-white underline underline-offset-2" />
          . Ao recusar depois de ter aceitado, os cookies do Google Analytics são apagados.
        </p>
      </section>

      <section>
        <h2>8. Seus direitos</h2>
        <p>Pela LGPD, você pode a qualquer momento:</p>
        <ul>
          <li>confirmar se tratamos seus dados e acessá-los;</li>
          <li>corrigir dados incompletos ou desatualizados;</li>
          <li>pedir a exclusão dos dados ou da conta;</li>
          <li>pedir a portabilidade dos dados;</li>
          <li>obter informações sobre com quem compartilhamos seus dados.</li>
        </ul>
      </section>

      <section>
        <h2>9. Contato</h2>
        <p>
          Para exercer seus direitos ou tirar dúvidas sobre privacidade,{" "}
          <a href={LINK_WHATSAPP_SUPORTE} target="_blank" rel="noopener noreferrer">
            fale conosco pelo WhatsApp
          </a>
          . Veja também os <Link href="/termos">Termos de uso</Link>.
        </p>
      </section>
    </PaginaLegal>
  );
}
