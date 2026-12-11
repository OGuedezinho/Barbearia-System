import type { Metadata } from "next";
import Link from "next/link";
import PaginaLegal from "@/components/site/PaginaLegal";
import { LINK_WHATSAPP_SUPORTE, MARCA } from "@/lib/marca";
import { DIAS_TESTE_GRATIS } from "@/lib/planos-sistema";

export const metadata: Metadata = {
  title: `Cancelamento e reembolso | ${MARCA.nome}`,
};

export default function Reembolso() {
  const nome = MARCA.nome;

  return (
    <PaginaLegal titulo="Política de cancelamento e reembolso" atualizadoEm="11 de dezembro de 2026">
      <p>
        Esta política explica como cancelar o {nome} e em quais situações devolvemos valores pagos.
        Ela faz parte dos <Link href="/termos">Termos de uso</Link>.
      </p>

      <section>
        <h2>1. Teste antes de pagar</h2>
        <p>
          Toda barbearia nova tem {DIAS_TESTE_GRATIS} dias grátis, sem cartão e sem pagamento. Use
          esse período para conferir se o sistema atende ao seu dia a dia antes de contratar.
        </p>
      </section>

      <section>
        <h2>2. Direito de arrependimento (7 dias)</h2>
        <p>
          Conforme o art. 49 do Código de Defesa do Consumidor, você pode desistir da{" "}
          <strong className="text-white">primeira contratação</strong> em até{" "}
          <strong className="text-white">7 dias corridos</strong> contados do pagamento, sem precisar
          justificar. Nesse caso, devolvemos <strong className="text-white">100% do valor pago</strong>.
        </p>
      </section>

      <section>
        <h2>3. Depois dos 7 dias e nas mensalidades seguintes</h2>
        <ul>
          <li>Você pode cancelar quando quiser, sem multa e sem fidelidade.</li>
          <li>
            Como não há cobrança automática, cancelar é simplesmente não pagar a próxima
            mensalidade. Se preferir, avise pelo WhatsApp.
          </li>
          <li>
            O mês já pago <strong className="text-white">não é devolvido</strong>, nem de forma
            proporcional, e o acesso continua normalmente até o fim do período contratado.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Quando sempre devolvemos</h2>
        <ul>
          <li>
            <strong className="text-white">Pagamento em duplicidade ou valor a mais:</strong>{" "}
            devolvemos a diferença integralmente.
          </li>
          <li>
            <strong className="text-white">Pagamento não liberado:</strong> se você pagou e não
            conseguimos liberar o acesso, devolvemos o valor integral.
          </li>
          <li>
            <strong className="text-white">Sistema fora do ar por falha nossa:</strong> se o{" "}
            {nome} ficar indisponível por mais de 48 horas seguidas por falha de responsabilidade
            nossa, os dias parados são compensados com dias extras de acesso.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Troca de plano</h2>
        <ul>
          <li>
            <strong className="text-white">Para um plano maior:</strong> você paga a diferença e o
            novo plano é liberado na hora.
          </li>
          <li>
            <strong className="text-white">Para um plano menor:</strong> a troca vale a partir da
            próxima mensalidade, sem devolução da diferença do mês em curso.
          </li>
        </ul>
      </section>

      <section>
        <h2>6. Como pedir o reembolso</h2>
        <ol className="ml-5 list-decimal space-y-1.5">
          <li>
            Chame no{" "}
            <a href={LINK_WHATSAPP_SUPORTE} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>{" "}
            informando o nome da barbearia, o e-mail da conta e o comprovante do Pix.
          </li>
          <li>Respondemos o pedido em até 2 dias úteis.</li>
          <li>
            Se aprovado, a devolução é feita por Pix em até 7 dias úteis, para a mesma conta que fez
            o pagamento.
          </li>
        </ol>
        <p className="mt-3">
          Após o reembolso da contratação, o acesso pago é encerrado. Seus dados continuam guardados
          e você pode voltar quando quiser, ou pedir a exclusão.
        </p>
      </section>

      <section>
        <h2>7. Situações sem reembolso</h2>
        <p>
          Fora dos casos acima e salvo o que a lei garante ao consumidor, não há devolução quando a
          conta é suspensa ou encerrada por violação dos <Link href="/termos">Termos de uso</Link>,
          nem por períodos pagos e não utilizados por escolha da barbearia.
        </p>
      </section>
    </PaginaLegal>
  );
}
