import type { Metadata } from "next";
import Link from "next/link";
import PaginaLegal from "@/components/site/PaginaLegal";
import { LINK_WHATSAPP_SUPORTE, MARCA } from "@/lib/marca";
import { DIAS_TESTE_GRATIS } from "@/lib/planos-sistema";

export const metadata: Metadata = {
  title: `Termos de uso | ${MARCA.nome}`,
};

export default function Termos() {
  const nome = MARCA.nome;

  return (
    <PaginaLegal titulo="Termos de uso" atualizadoEm="6 de dezembro de 2026">
      <p>
        Estes Termos de uso regulam a utilização do {nome}, sistema online de gestão para
        barbearias. Ao criar uma conta, você declara que leu e concorda com estes termos e com a{" "}
        <Link href="/privacidade">Política de privacidade</Link>.
      </p>

      <section>
        <h2>1. O serviço</h2>
        <p>
          O {nome} oferece ferramentas para organizar a barbearia, como agenda, cadastro de
          clientes, serviços, profissionais, controle financeiro e planos de cortes. Os recursos
          disponíveis dependem do plano contratado, conforme descrito na página inicial.
        </p>
      </section>

      <section>
        <h2>2. Conta de acesso</h2>
        <ul>
          <li>Para usar o {nome} é necessário criar uma conta com dados verdadeiros.</li>
          <li>
            Você é responsável por manter sua senha em segurança e por tudo o que for feito com a
            sua conta, inclusive pelos acessos que conceder a funcionários.
          </li>
          <li>Cada conta pode ser dona de uma barbearia.</li>
        </ul>
      </section>

      <section>
        <h2>3. Teste grátis</h2>
        <p>
          Toda barbearia nova recebe {DIAS_TESTE_GRATIS} dias de acesso gratuito, sem necessidade
          de cartão de crédito ou pagamento. Ao final do período, o acesso ao painel é suspenso até
          a contratação de um plano. Os dados cadastrados continuam guardados.
        </p>
      </section>

      <section>
        <h2>4. Planos, pagamento e renovação</h2>
        <ul>
          <li>Os planos são mensais e cobrados por barbearia, nos valores informados no site.</li>
          <li>
            O pagamento é feito por Pix. Após a conferência do pagamento, o acesso é liberado por 1
            mês, somado ao período que ainda restava.
          </li>
          <li>
            Não há renovação ou cobrança automática: para continuar usando, é preciso pagar a
            próxima mensalidade. Sem pagamento, o acesso é suspenso no vencimento.
          </li>
          <li>
            Os valores podem ser reajustados, com aviso prévio de pelo menos 30 dias. O reajuste
            não afeta períodos já pagos.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Cancelamento e reembolso</h2>
        <ul>
          <li>Você pode deixar de usar o {nome} a qualquer momento, sem multa.</li>
          <li>
            Conforme o Código de Defesa do Consumidor, a primeira contratação pode ser cancelada em
            até 7 dias após o pagamento, com devolução integral do valor.
          </li>
          <li>
            Fora desse prazo, não há devolução proporcional do mês já pago, e o acesso continua
            disponível até o fim do período contratado.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Uso adequado</h2>
        <p>Não é permitido usar o {nome} para:</p>
        <ul>
          <li>atividades ilegais ou que violem direitos de terceiros;</li>
          <li>cadastrar dados de pessoas sem uma justificativa legítima;</li>
          <li>tentar acessar dados de outras barbearias ou burlar os limites do plano.</li>
        </ul>
        <p className="mt-3">
          O descumprimento destas regras pode levar à suspensão da conta.
        </p>
      </section>

      <section>
        <h2>7. Dados da sua barbearia e dos seus clientes</h2>
        <p>
          Os dados que você cadastra (clientes, agendamentos, valores) pertencem à sua barbearia.
          Em relação aos dados dos seus clientes, a barbearia é a responsável (controladora) e o{" "}
          {nome} apenas os armazena e processa para prestar o serviço (operador), nos termos da Lei
          Geral de Proteção de Dados (LGPD). Mais detalhes na{" "}
          <Link href="/privacidade">Política de privacidade</Link>.
        </p>
      </section>

      <section>
        <h2>8. Disponibilidade</h2>
        <p>
          Trabalhamos para manter o {nome} disponível e seguro, mas podem ocorrer interrupções
          para manutenção ou por falhas de serviços de terceiros (hospedagem, internet). Sempre que
          possível, manutenções serão avisadas com antecedência.
        </p>
      </section>

      <section>
        <h2>9. Responsabilidade</h2>
        <p>
          O {nome} é uma ferramenta de apoio à gestão. A barbearia continua responsável pelas
          decisões do seu negócio, pelo atendimento aos seus clientes e pelas obrigações fiscais e
          trabalhistas. Não nos responsabilizamos por prejuízos causados por uso inadequado do
          sistema ou por informações cadastradas incorretamente.
        </p>
      </section>

      <section>
        <h2>10. Alterações destes termos</h2>
        <p>
          Estes termos podem ser atualizados. Mudanças importantes serão comunicadas no próprio
          sistema. A data da última atualização aparece no topo desta página.
        </p>
      </section>

      <section>
        <h2>11. Contato</h2>
        <p>
          Dúvidas, pedidos de cancelamento ou reembolso:{" "}
          <a href={LINK_WHATSAPP_SUPORTE} target="_blank" rel="noopener noreferrer">
            fale conosco pelo WhatsApp
          </a>
          .
        </p>
      </section>
    </PaginaLegal>
  );
}
