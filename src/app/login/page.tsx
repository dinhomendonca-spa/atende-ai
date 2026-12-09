"use client";

import { useActionState } from "react";
import { entrar } from "./actions";

export default function LoginPage() {
  const [estado, acao, pendente] = useActionState(
    entrar,
    { erro: "" }
  );

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-950 px-5 text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-96 w-96 rounded-full bg-emerald-500/10 blur-[120px]"
      />

      <section className="relative w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-900/90 p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 text-xl font-bold text-black">
            AI
          </div>

          <h1 className="text-3xl font-bold">
            Atende{" "}
            <span className="text-emerald-400">AI</span>
          </h1>

          <p className="mt-3 text-sm text-zinc-400">
            Central inteligente de atendimento comercial
          </p>
        </div>

        <form action={acao} className="space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              E-mail
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              placeholder="admin@empresa.com"
              maxLength={254}
              required
              disabled={pendente}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none transition focus:border-emerald-500"
            />
          </div>

          <div>
            <label
              htmlFor="senha"
              className="mb-2 block text-sm font-medium text-zinc-300"
            >
              Senha
            </label>

            <input
              id="senha"
              name="senha"
              type="password"
              autoComplete="current-password"
              placeholder="Sua senha"
              maxLength={1024}
              required
              disabled={pendente}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 outline-none transition focus:border-emerald-500"
            />
          </div>

          {estado.erro && (
            <div
              role="alert"
              className="rounded-xl border border-red-900 bg-red-950/40 p-3 text-sm text-red-300"
            >
              {estado.erro}
            </div>
          )}

          <button
            type="submit"
            disabled={pendente}
            className="w-full rounded-xl bg-emerald-500 px-4 py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pendente ? "Autenticando..." : "Entrar no painel"}
          </button>
        </form>

        <div className="mt-8 border-t border-zinc-800 pt-5 text-center">
          <p className="text-xs text-zinc-500">
            Ambiente de acesso restrito a administradores.
          </p>
        </div>
      </section>
    </main>
  );
}