"use server";

import { redirect } from "next/navigation";
import { criarSupabaseServidor } from "@/lib/supabase/server";

export type EstadoLogin = {
  erro: string;
};

export async function entrar(
  _estadoAnterior: EstadoLogin,
  formulario: FormData
): Promise<EstadoLogin> {
  const email = String(
    formulario.get("email") ?? ""
  ).trim();

  const senha = String(
    formulario.get("senha") ?? ""
  );

  if (
    !email ||
    !senha ||
    email.length > 254 ||
    senha.length > 1024
  ) {
    return {
      erro: "Informe um e-mail e uma senha validos.",
    };
  }

  try {
    const administradores = (
      process.env.ADMIN_USER_IDS ?? ""
    )
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    if (administradores.length === 0) {
      return {
        erro: "Autenticacao indisponivel.",
      };
    }

    const supabase = await criarSupabaseServidor();

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email,
        password: senha,
      });

    if (error || !data.user) {
      return {
        erro: "Credenciais invalidas ou acesso nao autorizado.",
      };
    }

    if (!administradores.includes(data.user.id)) {
      await supabase.auth.signOut({
        scope: "local",
      });

      return {
        erro: "Credenciais invalidas ou acesso nao autorizado.",
      };
    }
  } catch {
    return {
      erro: "Nao foi possivel realizar a autenticacao.",
    };
  }

  redirect("/");
}

export async function sair() {
  const supabase = await criarSupabaseServidor();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("Nao foi possivel encerrar a sessao.");
  }

  redirect("/login");
}