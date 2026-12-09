import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function criarSupabaseServidor() {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const chave =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !chave) {
    throw new Error(
      "Supabase Auth nao configurado."
    );
  }

  const cookieStore = await cookies();

  return createServerClient(url, chave, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },

      setAll(cookiesToSet) {
        cookiesToSet.forEach(
          ({ name, value, options }) => {
            cookieStore.set(name, value, options);
          }
        );
      },
    },
  });
}