"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SimboloMarca } from "@/components/site/Logo";

/*
 * Aberta pelo link do e-mail de recuperação (via /auth/confirmar),
 * que já deixa a pessoa logada. O proxy impede o acesso sem sessão.
 */
export default function RedefinirSenha() {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");

    if (senha.length < 6) {
      setErro("A senha precisa ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmarSenha) {
      setErro("As senhas não coincidem.");
      return;
    }

    setSalvando(true);

    const { error } = await createClient().auth.updateUser({ password: senha });

    if (error) {
      setSalvando(false);
      console.error("Erro ao redefinir senha:", error.message);
      setErro(
        error.code === "same_password"
          ? "A nova senha precisa ser diferente da anterior."
          : "Não foi possível salvar a nova senha. Peça um novo link e tente de novo."
      );
      return;
    }

    // "/" leva ao dashboard (ou ao cadastro da barbearia, se ainda não tiver).
    router.replace("/");
    router.refresh();
  }

  return (
    <main className="min-h-screen w-full bg-zinc-950 text-white flex items-center justify-center px-4 py-8">
      <section className="w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-8">
          <div className="mb-5 inline-flex">
            <SimboloMarca tamanho={56} />
          </div>
          <h1 className="text-3xl font-bold">Criar nova senha</h1>
          <p className="text-zinc-400 mt-2">Digite a nova senha da sua conta.</p>
        </div>

        <form onSubmit={salvar} className="space-y-5">
          <div>
            <label className="block text-sm font-medium mb-2">Nova senha</label>
            <input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Mínimo de 6 caracteres"
              autoComplete="new-password"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 outline-none focus:border-white transition"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Confirmar nova senha</label>
            <input
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Digite a senha novamente"
              autoComplete="new-password"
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
            disabled={salvando}
            className="w-full bg-white text-black font-semibold py-3 rounded-lg hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {salvando ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>
      </section>
    </main>
  );
}
