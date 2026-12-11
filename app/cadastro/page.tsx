"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { formatarMoeda } from "@/lib/formatadores";
import {
  DIAS_TESTE_GRATIS,
  buscarPlanoSistema,
  salvarPlanoEscolhido,
} from "@/lib/planos-sistema";
import { MARCA } from "@/lib/marca";
import { manterConectadoNoNavegador } from "@/lib/sessao";
import { SimboloMarca } from "@/components/site/Logo";

export default function CadastroPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-zinc-950" />}>
      <Cadastro />
    </Suspense>
  );
}

function Cadastro() {
  const supabase = createClient();
  const router = useRouter();
  const parametros = useSearchParams();

  /*
   * /cadastro?plano=profissional -> veio de um plano
   * /cadastro                     -> teste grátis
   */
  const plano = buscarPlanoSistema(parametros.get("plano"));

  useEffect(() => {
    salvarPlanoEscolhido(plano?.id ?? null);
  }, [plano]);

  const [contaCriada, setContaCriada] = useState(false);

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [mensagem, setMensagem] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function handleCadastro(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setMensagem("");

    if (!nome || !email || !senha || !confirmarSenha) {
      setMensagem("Preencha todos os campos.");
      return;
    }

    if (senha !== confirmarSenha) {
      setMensagem("As senhas não coincidem.");
      return;
    }

    if (senha.length < 6) {
      setMensagem("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    setCarregando(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        // Link do e-mail de confirmação: entra logado e segue para o cadastro da barbearia.
        emailRedirectTo: `${window.location.origin}/auth/confirmar?next=/criar-barbearia`,
        data: {
          nome,
        },
      },
    });

    if (error) {
      setCarregando(false);
      setMensagem(error.message);
      return;
    }

    // Se o projeto não exige confirmação de e-mail, já entra logado.
    if (data.session) {
      manterConectadoNoNavegador();
      router.push("/criar-barbearia");
      return;
    }

    setCarregando(false);
    setContaCriada(true);
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-white flex items-center justify-center px-4 py-8">
      <section className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <Link
            href="/"
            className="mb-5 inline-flex"
            aria-label={`${MARCA.nome} - Início`}
          >
            <SimboloMarca tamanho={56} />
          </Link>

          <h1 className="text-3xl font-bold">
            Criar conta
          </h1>

          <p className="text-zinc-400 mt-2">
            Crie sua conta no {MARCA.nome}.
          </p>
        </div>

        {/* PLANO ESCOLHIDO */}

        <div className="mb-6 rounded-xl border border-zinc-700 bg-zinc-800/60 p-4">
          {plano ? (
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                  Plano escolhido
                </p>
                <p className="font-semibold">
                  {plano.nome} · {formatarMoeda(plano.valor)}/mês
                </p>
              </div>

              <Link
                href="/#planos"
                className="shrink-0 text-xs text-zinc-400 underline-offset-2 hover:text-white hover:underline"
              >
                Trocar
              </Link>
            </div>
          ) : (
            <div>
              <p className="text-[11px] uppercase tracking-widest text-zinc-500">
                Teste grátis
              </p>
              <p className="font-semibold">
                {DIAS_TESTE_GRATIS} dias de acesso completo, sem pagar nada
              </p>
            </div>
          )}

          <p className="mt-3 text-xs leading-5 text-zinc-500">
            {plano
              ? "Depois de criar a conta e cadastrar sua barbearia, você confirma o plano e faz o pagamento pelo Pix."
              : "Depois de criar a conta e cadastrar sua barbearia, você já pode usar o sistema."}
          </p>
        </div>

        {contaCriada ? (
          <div className="space-y-4 text-center">
            <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4 text-sm leading-6">
              <p className="font-semibold">Conta criada!</p>
              <p className="mt-1 text-zinc-400">
                Enviamos um link para <span className="text-white">{email}</span>.
                Abra o e-mail e clique no link de confirmação para continuar. Confira também a caixa de spam.
              </p>
            </div>

            <Link
              href="/login"
              className="block w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-zinc-200 transition"
            >
              Já confirmei, entrar com minha senha
            </Link>
          </div>
        ) : (

        <form
          onSubmit={handleCadastro}
          className="space-y-5"
        >
          <div>
            <label className="block text-sm font-medium mb-2">
              Nome completo
            </label>

            <input
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              E-mail
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@email.com"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Senha
            </label>

            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Crie uma senha"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Confirmar senha
            </label>

            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) =>
                setConfirmarSenha(e.target.value)
              }
              placeholder="Digite a senha novamente"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white"
            />
          </div>

          {mensagem && (
            <div className="bg-zinc-800 border border-zinc-700 rounded-lg p-3 text-sm text-center">
              {mensagem}
            </div>
          )}

          <button
            type="submit"
            disabled={carregando}
            className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-zinc-200 transition disabled:opacity-50"
          >
            {carregando
              ? "Criando conta..."
              : "Criar conta"}
          </button>

          <p className="text-center text-xs leading-5 text-zinc-500">
            Ao criar sua conta, você concorda com os{" "}
            <Link href="/termos" target="_blank" className="text-zinc-300 underline">
              Termos de uso
            </Link>
            , a{" "}
            <Link href="/privacidade" target="_blank" className="text-zinc-300 underline">
              Política de privacidade
            </Link>{" "}
            e a{" "}
            <Link href="/reembolso" target="_blank" className="text-zinc-300 underline">
              Política de reembolso
            </Link>
            .
          </p>
        </form>
        )}

        <div className="text-center mt-6">
          <p className="text-sm text-zinc-400">
            Já possui uma conta?
          </p>

          <Link
            href="/login"
            className="text-white font-semibold mt-2 inline-block hover:underline"
          >
            Entrar
          </Link>
        </div>
      </section>
    </main>
  );
}