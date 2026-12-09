import { NextResponse } from "next/server";
import { criarSupabaseServidor } from "@/lib/supabase/server";

export async function verificarAdministrador() {
  const administradores = (
    process.env.ADMIN_USER_IDS ?? ""
  )
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    administradores.length === 0
  ) {
    return NextResponse.json(
      { erro: "Autenticacao indisponivel." },
      { status: 503 }
    );
  }

  try {
    const supabase = await criarSupabaseServidor();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return NextResponse.json(
        { erro: "Autenticacao necessaria." },
        { status: 401 }
      );
    }

    if (!administradores.includes(user.id)) {
      return NextResponse.json(
        { erro: "Acesso nao autorizado." },
        { status: 403 }
      );
    }

    return null;
  } catch {
    return NextResponse.json(
      { erro: "Autenticacao indisponivel." },
      { status: 503 }
    );
  }
}