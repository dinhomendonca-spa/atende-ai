"use client";

import { useFormStatus } from "react-dom";
import { sair } from "@/app/login/actions";

function BotaoSair() {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg border border-zinc-700 bg-zinc-900 px-4 py-2 text-sm text-zinc-300 shadow-lg transition hover:border-red-500 hover:text-red-400 disabled:opacity-50"
    >
      {pending ? "Saindo..." : "Sair"}
    </button>
  );
}

export default function LogoutButton() {
  return (
    <form
      action={sair}
      className="fixed bottom-4 left-4 z-40"
    >
      <BotaoSair />
    </form>
  );
}