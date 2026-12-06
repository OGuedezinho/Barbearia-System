import { createClient } from "@/lib/supabase/client";

export type TipoUsuario = "dono" | "membro";

export interface BarbeariaUsuario {
  id: string;
  nome: string;
  logo_url: string | null;
  cor_primaria: string | null;
  cor_secundaria: string | null;
  whatsapp: string | null;
  mensagem_confirmacao: string | null;
  telefone: string | null;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  cep: string | null;
  descricao: string | null;
  horarios_funcionamento: Record<string, unknown> | null;
}

export interface ResultadoBarbearia {
  barbearia: BarbeariaUsuario | null;
  tipoUsuario: TipoUsuario | null;
  cargo: string | null;
  error: Error | null;
}

const COLUNAS_BARBEARIA = `
  id,
  nome,
  logo_url,
  cor_primaria,
  cor_secundaria,
  whatsapp,
  mensagem_confirmacao,
  telefone,
  endereco,
  cidade,
  estado,
  cep,
  descricao,
  horarios_funcionamento
`;

function falha(
  mensagem: string,
  tipoUsuario: TipoUsuario | null = null,
  cargo: string | null = null
): ResultadoBarbearia {
  return { barbearia: null, tipoUsuario, cargo, error: new Error(mensagem) };
}

/**
 * Busca a barbearia do usuário logado.
 *
 * DONO:   barbearias.owner_id = auth.users.id
 * MEMBRO: membros_barbearia.user_id = auth.users.id (ativo = true)
 *         membros_barbearia.barbearia_id = barbearias.id
 */
export async function getBarbeariaDoUsuario(): Promise<ResultadoBarbearia> {
  const supabase = createClient();

  // 1. Usuário logado
  const {
    data: { user },
    error: erroUsuario,
  } = await supabase.auth.getUser();

  if (erroUsuario) {
    console.error("Erro ao obter usuário autenticado:", erroUsuario.message);
    return falha(erroUsuario.message || "Erro ao obter usuário autenticado.");
  }

  if (!user) {
    return falha("Usuário não autenticado.");
  }

  // 2. É dono? (a coluna correta é owner_id, não dono_id)
  const { data: barbeariaDono, error: erroDono } = await supabase
    .from("barbearias")
    .select(COLUNAS_BARBEARIA)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (erroDono) {
    console.error("Erro ao buscar barbearia do dono:", erroDono);
    return falha(erroDono.message || "Erro ao buscar barbearia do dono.");
  }

  if (barbeariaDono) {
    return {
      barbearia: barbeariaDono as BarbeariaUsuario,
      tipoUsuario: "dono",
      cargo: "Administrador",
      error: null,
    };
  }

  // 3. Não é dono: procura vínculo como membro
  const { data: membro, error: erroMembro } = await supabase
    .from("membros_barbearia")
    .select("barbearia_id, cargo, ativo")
    .eq("user_id", user.id)
    .eq("ativo", true)
    .maybeSingle();

  if (erroMembro) {
    console.error("Erro ao buscar membro:", erroMembro);
    return falha(erroMembro.message || "Erro ao buscar vínculo do usuário.");
  }

  if (!membro) {
    return falha("Este usuário não está associado a nenhuma barbearia.");
  }

  // 4. Barbearia do membro
  const { data: barbeariaMembro, error: erroBarbeariaMembro } = await supabase
    .from("barbearias")
    .select(COLUNAS_BARBEARIA)
    .eq("id", membro.barbearia_id)
    .maybeSingle();

  if (erroBarbeariaMembro) {
    console.error("Erro ao buscar barbearia do membro:", erroBarbeariaMembro);
    return falha(
      erroBarbeariaMembro.message || "Erro ao buscar barbearia do membro.",
      "membro",
      membro.cargo ?? null
    );
  }

  if (!barbeariaMembro) {
    return falha(
      "A barbearia associada ao funcionário não foi encontrada.",
      "membro",
      membro.cargo ?? null
    );
  }

  return {
    barbearia: barbeariaMembro as BarbeariaUsuario,
    tipoUsuario: "membro",
    cargo: membro.cargo ?? "Barbeiro",
    error: null,
  };
}
