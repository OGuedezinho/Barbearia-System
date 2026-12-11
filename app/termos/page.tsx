import type { Metadata } from "next";
import Link from "next/link";
import PaginaLegal from "@/components/site/PaginaLegal";
import { LINK_WHATSAPP_SUPORTE, MARCA, RESPONSAVEL } from "@/lib/marca";
import { DIAS_TESTE_GRATIS } from "@/lib/planos-sistema";

export const metadata: Metadata = {
  title: `Termos de uso | ${MARCA.nome}`,
};

export default function Termos() {
  const nome = MARCA.nome;

  return (
    <PaginaLegal titulo="Termos de uso" atualizadoEm="11 de dezembro de 2026">
      <p>
        Estes Termos de uso regulam a contratação e a utilização do {nome}, sistema online de gestão
        para barbearias. Ao criar uma conta, você declara que leu, entendeu e concorda com estes
        termos, com a <Link href="/privacidade">Política de privacidade</Link> e com a{" "}
        <Link href="/reembolso">Política de cancelamento e reembolso</Link>. Se não concordar, não
        utilize o sistema.
      </p>

      <section>
        <h2>1. Quem presta o serviço</h2>
        <p>
          O {nome} é oferecido por{" "}
          <strong className="text-white">{RESPONSAVEL.nome || "[nome do responsável]"}</strong>
          {RESPONSAVEL.documento
            ? `, inscrito(a) no ${RESPONSAVEL.documento.replace(/\D/g, "").length > 11 ? "CNPJ" : "CPF"} sob o nº ${RESPONSAVEL.documento}`
            : ""}
          {RESPONSAVEL.cidade ? `, com sede em ${RESPONSAVEL.cidade}` : ""}. Atendimento pelo{" "}
          <a href={LINK_WHATSAPP_SUPORTE} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          .
        </p>
      </section>

      <section>
        <h2>2. O serviço</h2>
        <ul>
          <li>
            O {nome} oferece ferramentas para organizar a barbearia, como agenda, cadastro de
            clientes, serviços, profissionais, controle financeiro e planos de cortes. Os recursos
            disponíveis dependem do plano contratado, conforme descrito na página inicial.
          </li>
          <li>
            O sistema é fornecido “como está”, e pode receber melhorias, ajustes e mudanças de
            funcionamento ao longo do tempo. Recursos podem ser alterados ou substituídos, desde que
            o serviço principal (agenda, clientes e financeiro) continue disponível no plano
            contratado.
          </li>
          <li>
            O {nome} <strong className="text-white">não</strong> emite nota fiscal, não faz
            contabilidade e não substitui o contador. Os valores do financeiro são um controle
            interno da barbearia, sem valor de documento fiscal.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Conta de acesso</h2>
        <ul>
          <li>
            Para usar o {nome} é necessário ter 18 anos ou mais e criar uma conta com dados
            verdadeiros.
          </li>
          <li>
            Você é responsável por manter sua senha em segurança e por tudo o que for feito com a
            sua conta, inclusive pelos acessos que conceder a funcionários. Avise-nos imediatamente
            se suspeitar de uso indevido.
          </li>
          <li>Cada conta pode ser dona de uma barbearia.</li>
        </ul>
      </section>

      <section>
        <h2>4. Teste grátis</h2>
        <p>
          Toda barbearia nova recebe {DIAS_TESTE_GRATIS} dias de acesso gratuito, sem necessidade
          de cartão de crédito ou pagamento, para avaliar se o sistema atende às suas necessidades
          antes de contratar. Ao final do período, o acesso ao painel é suspenso até a contratação de
          um plano. Os dados cadastrados continuam guardados.
        </p>
      </section>

      <section>
        <h2>5. Planos, pagamento e renovação</h2>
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
            Os valores podem ser reajustados, com aviso prévio de pelo menos 30 dias. O reajuste não
            afeta períodos já pagos.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Cancelamento e reembolso</h2>
        <p>
          Você pode deixar de usar o {nome} a qualquer momento, sem multa. As regras de devolução de
          valores (incluindo o direito de arrependimento de 7 dias do Código de Defesa do
          Consumidor) estão na{" "}
          <Link href="/reembolso">Política de cancelamento e reembolso</Link>, que faz parte destes
          termos.
        </p>
      </section>

      <section>
        <h2>7. Uso adequado</h2>
        <p>Não é permitido usar o {nome} para:</p>
        <ul>
          <li>atividades ilegais ou que violem direitos de terceiros;</li>
          <li>cadastrar dados de pessoas sem uma justificativa legítima;</li>
          <li>
            enviar mensagens em massa, spam ou mensagens a quem pediu para não ser contatado (por
            exemplo, pelos atalhos de WhatsApp do sistema);
          </li>
          <li>
            tentar acessar dados de outras barbearias, burlar os limites do plano, copiar, revender
            ou fazer engenharia reversa do sistema;
          </li>
          <li>sobrecarregar ou atrapalhar o funcionamento do serviço.</li>
        </ul>
        <p className="mt-3">
          O descumprimento destas regras pode levar à suspensão ou ao encerramento da conta, sem
          prejuízo das medidas legais cabíveis.
        </p>
      </section>

      <section>
        <h2>8. Dados da sua barbearia e dos seus clientes</h2>
        <ul>
          <li>
            Os dados que você cadastra (clientes, agendamentos, valores) pertencem à sua barbearia.
            Você é responsável pela veracidade deles e por ter autorização para cadastrá-los.
          </li>
          <li>
            Em relação aos dados dos seus clientes, a barbearia é a controladora e o {nome} é o
            operador, nos termos da LGPD (Lei nº 13.709/2018). Cabe à barbearia informar seus
            clientes, atender aos pedidos deles e cadastrar somente o necessário.
          </li>
          <li>
            Mensagens enviadas aos seus clientes (inclusive pelos botões de WhatsApp do sistema) são
            de responsabilidade da barbearia, que deve respeitar quem não quiser ser contatado.
          </li>
          <li>
            Recomendamos exportar periodicamente seus relatórios (por exemplo, a planilha do
            financeiro) como cópia de segurança própria.
          </li>
        </ul>
        <p className="mt-3">
          Mais detalhes na <Link href="/privacidade">Política de privacidade</Link>.
        </p>
      </section>

      <section>
        <h2>9. Disponibilidade</h2>
        <p>
          Trabalhamos para manter o {nome} disponível e seguro, mas não garantimos funcionamento
          ininterrupto ou livre de erros. Podem ocorrer interrupções para manutenção ou por falhas de
          serviços de terceiros (hospedagem, banco de dados, internet, WhatsApp). Sempre que
          possível, manutenções programadas serão avisadas com antecedência.
        </p>
      </section>

      <section>
        <h2>10. Limitação de responsabilidade</h2>
        <ul>
          <li>
            O {nome} é uma ferramenta de apoio à gestão. A barbearia continua responsável pelas
            decisões do seu negócio, pelo atendimento aos seus clientes, pelos preços praticados e
            pelas obrigações fiscais, trabalhistas e previdenciárias, inclusive pagamento de
            comissões e salários.
          </li>
          <li>
            Não nos responsabilizamos por prejuízos decorrentes de: uso inadequado do sistema;
            informações cadastradas de forma incorreta; falhas de internet, do aparelho do usuário
            ou de serviços de terceiros; acesso indevido causado por senha compartilhada ou mal
            guardada; ou decisões tomadas com base nos relatórios do sistema.
          </li>
          <li>
            Não respondemos por danos indiretos, como lucros cessantes, perda de clientes ou de
            oportunidades de negócio.
          </li>
          <li>
            Na máxima extensão permitida pela lei, a responsabilidade total do {nome} por qualquer
            reclamação relacionada ao serviço fica limitada ao valor pago pela barbearia nos 3
            (três) meses anteriores ao fato.
          </li>
          <li>
            Nada nestes termos afasta direitos que a lei garante ao consumidor e que não possam ser
            renunciados.
          </li>
        </ul>
      </section>

      <section>
        <h2>11. Caso fortuito e força maior</h2>
        <p>
          Não haverá responsabilidade por atrasos ou falhas causados por eventos fora do nosso
          controle razoável, como quedas gerais de energia ou internet, falhas de provedores,
          ataques cibernéticos, desastres naturais ou determinações de autoridades.
        </p>
      </section>

      <section>
        <h2>12. Propriedade do sistema</h2>
        <p>
          O {nome}, sua marca, logotipo, telas, textos e código pertencem ao responsável indicado no
          item 1. A contratação dá à barbearia apenas o direito de uso do sistema enquanto o plano
          estiver ativo, sem transferência de propriedade.
        </p>
      </section>

      <section>
        <h2>13. Suspensão e encerramento</h2>
        <ul>
          <li>Sem pagamento, o acesso ao painel é suspenso no vencimento, e os dados são mantidos.</li>
          <li>
            Podemos suspender ou encerrar contas que violem estes termos, com aviso quando possível.
          </li>
          <li>
            Você pode pedir a exclusão da conta e dos dados a qualquer momento pelo WhatsApp. A
            exclusão é definitiva e feita em até 30 dias, exceto o que a lei obrigue a manter.
          </li>
        </ul>
      </section>

      <section>
        <h2>14. Alterações destes termos</h2>
        <p>
          Estes termos podem ser atualizados. Mudanças importantes serão comunicadas no próprio
          sistema ou por WhatsApp/e-mail com antecedência. Continuar usando o {nome} depois da
          mudança significa concordar com a nova versão. A data da última atualização aparece no
          topo desta página.
        </p>
      </section>

      <section>
        <h2>15. Lei aplicável e foro</h2>
        <p>
          Estes termos seguem as leis do Brasil. Fica eleito o foro da comarca de{" "}
          {RESPONSAVEL.cidade || "[cidade do responsável]"} para resolver eventuais conflitos,
          ressalvado o direito do consumidor de propor ação no foro do seu próprio domicílio. Antes de
          qualquer medida, pedimos que entre em contato: a maioria dos problemas se resolve por
          conversa.
        </p>
      </section>

      <section>
        <h2>16. Contato</h2>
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
