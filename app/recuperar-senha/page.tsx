"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { SimboloMarca } from "@/components/site/Logo";

export default function RecuperarSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState("");

  async function enviarLink(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");

    if (!email.trim()) {
      setErro("Informe o e-mail da sua conta.");
      return;
    }

    setEnviando(true);

    const { error } = await createClient().auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/auth/confirmar?next=/redefinir-senha`,
    });

    setEnviando(false);

    if (error) {
      console.error("Erro ao enviar recuperação:", error.message);
      setErro(
        error.status === 429
          ? "Muitas tentativas. Aguarde alguns minutos e tente de novo."
          : "Não foi possível enviar o e-mail agora. Tente novamente."
      );
      return;
    }

    // Mesmo que o e-mail não exista, mostramos a mesma mensagem (não revela quem tem conta).
    setEnviado(true);
  }

  return (
    <main className="min-h-screen w-full bg-zinc-950 text-white flex items-center justify-center px-4 py-8">
      <section className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <Link href="/" className="mb-5 inline-flex" aria-label="Início">
            <SimboloMarca tamanho={56} />
          </Link>
          <h1 className="text-3xl font-bold">Esqueci minha senha</h1>
          <p className="text-zinc-400 mt-2">
            Enviaremos um link para você criar uma nova senha.
          </p>
        </div>

        {enviado ? (
          <div className="space-y-5 text-center">
            <div className="rounded-lg border border-zinc-700 bg-zinc-800 p-4 text-sm leading-6">
              <p className="font-semibold">Verifique seu e-mail</p>
              <p className="mt-1 text-zinc-400">
                Se existir uma conta com <span className="text-white">{email}</span>, você vai
                receber um link em alguns minutos. Confira também a caixa de spam.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEnviado(false)}
              className="text-sm text-zinc-400 hover:text-white transition"
            >
              Não recebi, enviar de novo
            </button>
          </div>
        ) : (
          <form onSubmit={enviarLink} className="space-y-5">
            <div>
              <label className="block text-sm font-medium mb-2">E-mail</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@email.com"
                autoComplete="email"
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white transition"
              />
            </div>

            {erro && (
              <div className="bg-red-950/40 border border-red-900 rounded-lg p-3 text-sm text-center text-red-300">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={enviando}
              className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {enviando ? "Enviando..." : "Enviar link"}
            </button>
          </form>
        )}

        <div className="text-center mt-6">
          <Link href="/login" className="text-sm text-white font-semibold hover:underline">
            ← Voltar para o login
          </Link>
        </div>
      </section>
    </main>
  );
}
