"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import { createClient } from "@/lib/supabase/client";
import { formatarMoeda } from "@/lib/formatadores";
import { gerarPixCopiaECola } from "@/lib/pix";
import {
  PLANOS_SISTEMA,
  RECEBEDOR_PIX,
  WHATSAPP_COMPROVANTE,
  buscarPlanoSistema,
  limparPlanoEscolhido,
  type StatusAssinaturaSistema,
} from "@/lib/planos-sistema";
import { MARCA } from "@/lib/marca";

export default function PagamentoPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950" />}>
      <Pagamento />
    </Suspense>
  );
}

function Pagamento() {
  const parametros = useSearchParams();
  const plano = buscarPlanoSistema(parametros.get("plano")) ?? PLANOS_SISTEMA[0];

  const [copiado, setCopiado] = useState(false);
  const [qrCode, setQrCode] = useState("");
  const [status, setStatus] = useState<StatusAssinaturaSistema | null>(null);

  const pixCopiaECola = useMemo(
    () =>
      gerarPixCopiaECola({
        ...RECEBEDOR_PIX,
        valor: plano.valor,
        txid: `BARBERSYS${plano.id.toUpperCase()}`,
      }),
    [plano]
  );

  useEffect(() => {
    let ativo = true;

    QRCode.toDataURL(pixCopiaECola, { width: 320, margin: 1 })
      .then((imagem) => ativo && setQrCode(imagem))
      .catch((erro) => console.error("Erro ao gerar QR Code:", erro));

    return () => {
      ativo = false;
    };
  }, [pixCopiaECola]);

  // Chegou ao pagamento: o plano guardado desde a página inicial já cumpriu o papel.
  // Também identifica a barbearia na mensagem do comprovante.
  useEffect(() => {
    limparPlanoEscolhido();

    createClient()
      .rpc("status_assinatura_sistema")
      .then(({ data }) => {
        const linha = Array.isArray(data) ? data[0] : null;
        if (linha) setStatus(linha as StatusAssinaturaSistema);
      });
  }, []);

  async function copiarPix() {
    try {
      await navigator.clipboard.writeText(pixCopiaECola);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      alert("Não foi possível copiar. Selecione e copie o código manualmente.");
    }
  }

  const mensagemComprovante = [
    `Olá! Fiz o pagamento do plano ${plano.nome} (${formatarMoeda(plano.valor)}) do ${MARCA.nome}.`,
    status ? `Barbearia: ${status.barbearia_nome}` : "Barbearia: ",
    status ? `Código: ${status.barbearia_id}` : null,
    "Segue o comprovante:",
  ]
    .filter(Boolean)
    .join("\n");

  const linkWhatsApp = `https://wa.me/${WHATSAPP_COMPROVANTE}?text=${encodeURIComponent(mensagemComprovante)}`;

  return (
    <main className="min-h-screen w-full bg-zinc-950 px-5 py-12 text-white">
      <div className="mx-auto max-w-2xl">
        <Link
          href={`/precos?plano=${plano.id}`}
          className="text-sm text-zinc-400 transition hover:text-white"
        >
          ← Voltar aos planos
        </Link>

        <div className="mt-10 rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl sm:p-10">
          {/* TROCAR DE PLANO */}

          <div className="grid grid-cols-3 gap-2 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5">
            {PLANOS_SISTEMA.map((opcao) => (
              <Link
                key={opcao.id}
                href={`/precos/pagamentos?plano=${opcao.id}`}
                replace
                scroll={false}
                className={`rounded-lg px-2 py-2.5 text-center text-xs font-bold transition sm:text-sm ${
                  opcao.id === plano.id
                    ? "bg-white text-black"
                    : "text-zinc-400 hover:bg-zinc-900 hover:text-white"
                }`}
              >
                {opcao.nome}
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <p className="text-[11px] uppercase tracking-widest text-zinc-500">
              {MARCA.nome}
            </p>

            <h1 className="mt-3 text-3xl font-bold">
              Pagamento do plano {plano.nome}
            </h1>

            <p className="mt-3 text-sm text-zinc-400">
              Escaneie o QR Code ou utilize o Pix copia e cola.
            </p>

            <p className="mt-7 text-5xl font-bold tracking-tight">
              {formatarMoeda(plano.valor)}
            </p>

            <p className="mt-2 text-sm text-zinc-500">
              Assinatura mensal por barbearia
            </p>
          </div>

          <div className="mt-10 flex min-h-72 items-center justify-center rounded-xl bg-white p-4">
            {qrCode ? (
              <img
                src={qrCode}
                alt={`QR Code Pix do plano ${plano.nome}`}
                className="mx-auto w-full max-w-xs"
              />
            ) : (
              <p className="text-sm text-zinc-500">Gerando QR Code...</p>
            )}
          </div>

          <div className="mt-8">
            <h2 className="text-lg font-semibold">Pix copia e cola</h2>

            <div className="mt-3 select-all break-all rounded-lg border border-zinc-700 bg-zinc-800 p-4 text-sm text-zinc-400">
              {pixCopiaECola}
            </div>

            <button
              type="button"
              onClick={copiarPix}
              className="mt-4 w-full rounded-lg bg-white px-5 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
            >
              {copiado ? "Pix copiado!" : "Copiar código Pix"}
            </button>
          </div>

          {/* PRÓXIMOS PASSOS */}

          <div className="mt-8 rounded-xl border border-zinc-700 bg-zinc-800/60 p-5">
            <h2 className="font-semibold">Depois de pagar</h2>

            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-7 text-zinc-300">
              <li>Envie o comprovante pelo WhatsApp no botão abaixo.</li>
              <li>Conferimos o pagamento e liberamos o plano manualmente.</li>
              <li>Seu acesso é estendido por mais 1 mês a partir da data de vencimento atual.</li>
            </ol>

            <a
              href={linkWhatsApp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 flex w-full items-center justify-center rounded-lg bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
            >
              Enviar comprovante pelo WhatsApp
            </a>

            {!status && (
              <p className="mt-3 text-center text-xs text-zinc-500">
                Informe o nome da sua barbearia na mensagem.
              </p>
            )}

            <p className="mt-4 text-center text-xs leading-5 text-zinc-500">
              Ao pagar, você concorda com os{" "}
              <Link href="/termos" target="_blank" className="text-zinc-300 underline">
                Termos de uso
              </Link>
              . Primeira contratação: devolução integral em até 7 dias.{" "}
              <Link href="/reembolso" target="_blank" className="text-zinc-300 underline">
                Ver política de reembolso
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
