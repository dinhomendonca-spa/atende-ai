import { createServerClient } from "@supabase/ssr";
import {
  NextRequest,
  NextResponse,
} from "next/server";

export async function proxy(request: NextRequest) {
  let resposta = NextResponse.next({ request });

  function redirecionar(caminho: string) {
    const url = request.nextUrl.clone();

    url.pathname = caminho;
    url.search = "";

    const destino = NextResponse.redirect(url);

    for (const cookie of resposta.cookies.getAll()) {
      destino.cookies.set(cookie);
    }

    destino.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    return destino;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  const chave =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  const administradores = (
    process.env.ADMIN_USER_IDS ?? ""
  )
    .split(",")
    .map((id) => id.trim())
    .filter(Boolean);

  const paginaLogin =
    request.nextUrl.pathname === "/login";

  if (
    !url ||
    !chave ||
    administradores.length === 0
  ) {
    return paginaLogin
      ? resposta
      : redirecionar("/login");
  }

  try {
    const supabase = createServerClient(
      url,
      chave,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },

          setAll(cookiesToSet) {
            cookiesToSet.forEach(
              ({ name, value }) => {
                request.cookies.set(name, value);
              }
            );

            resposta = NextResponse.next({
              request,
            });

            cookiesToSet.forEach(
              ({ name, value, options }) => {
                resposta.cookies.set(
                  name,
                  value,
                  options
                );
              }
            );
          },
        },
      }
    );

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    const autorizado =
      !error &&
      !!user &&
      administradores.includes(user.id);

    if (!autorizado && !paginaLogin) {
      return redirecionar("/login");
    }

    if (
      autorizado &&
      paginaLogin &&
      request.method === "GET"
    ) {
      return redirecionar("/");
    }

    resposta.headers.set(
      "Cache-Control",
      "private, no-store"
    );

    return resposta;
  } catch {
    return paginaLogin
      ? resposta
      : redirecionar("/login");
  }
}

export const config = {
  matcher: [
    "/",
    "/login",
    "/conversas/:path*",
    "/configuracoes/:path*",
  ],
};