"use client";

import { useState, type FormEvent } from "react";

const etapas = [
  { id: "novo", nome: "Novo", cor: "bg-sky-400" },
  { id: "conversando", nome: "Conversando", cor: "bg-violet-400" },
  { id: "demonstracao", nome: "Demonstração", cor: "bg-amber-400" },
  { id: "negociacao", nome: "Negociação", cor: "bg-orange-400" },
  { id: "cliente", nome: "Cliente", cor: "bg-emerald-400" },
  { id: "perdido", nome: "Perdido", cor: "bg-red-400" },
] as const;

type Status = (typeof etapas)[number]["id"];

type Lead = {
  id: string;
  nome: string;
  empresa: string;
  interesse: string;
  status: Status;
};

type Mensagem = {
  id: string;
  autor: "cliente" | "lia";
  texto: string;
};

type Evento = {
  id: string;
  titulo: string;
  detalhe: string;
};

type Secao = "painel" | "leads" | "conversas" | "arquitetura";

const leadsIniciais: Lead[] = [
  {
    id: "1",
    nome: "Mariana Alves",
    empresa: "Flor de Café",
    interesse: "Cardápio digital",
    status: "novo",
  },
  {
    id: "2",
    nome: "Rafael Costa",
    empresa: "Studio Horizonte",
    interesse: "Loja virtual",
    status: "conversando",
  },
  {
    id: "3",
    nome: "Camila Rocha",
    empresa: "Bella Moda",
    interesse: "Catálogo online",
    status: "demonstracao",
  },
  {
    id: "4",
    nome: "Lucas Martins",
    empresa: "Sabor da Vila",
    interesse: "Pedidos online",
    status: "negociacao",
  },
  {
    id: "5",
    nome: "Juliana Lima",
    empresa: "Essência Natural",
    interesse: "Loja virtual",
    status: "cliente",
  },
  {
    id: "6",
    nome: "Pedro Santos",
    empresa: "Urban Style",
    interesse: "Catálogo digital",
    status: "novo",
  },
  {
    id: "7",
    nome: "Ana Ribeiro",
    empresa: "Casa Botânica",
    interesse: "Automação comercial",
    status: "cliente",
  },
  {
    id: "8",
    nome: "Bruno Ferreira",
    empresa: "Ponto Criativo",
    interesse: "Atendimento digital",
    status: "conversando",
  },
];

const mensagensIniciais: Record<string, Mensagem[]> = {
  "2": [
    {
      id: "m1",
      autor: "cliente",
      texto: "Olá! Gostaria de saber como funciona a loja virtual.",
    },
    {
      id: "m2",
      autor: "lia",
      texto: "Olá, Rafael! Sou a Lia. Posso apresentar uma solução para organizar seus produtos e receber pedidos online. Você já vende pela internet?",
    },
    {
      id: "m3",
      autor: "cliente",
      texto: "Atualmente vendo pelo Instagram.",
    },
    {
      id: "m4",
      autor: "lia",
      texto: "Ótimo! Um catálogo digital pode facilitar a apresentação dos produtos e centralizar seus pedidos. Gostaria de conhecer uma demonstração?",
    },
  ],
};

const eventosIniciais: Evento[] = [
  {
    id: "e1",
    titulo: "Atendimento concluído",
    detalhe: "Rafael Costa recebeu uma resposta simulada.",
  },
  {
    id: "e2",
    titulo: "Lead identificado",
    detalhe: "Camila Rocha está na etapa de demonstração.",
  },
  {
    id: "e3",
    titulo: "Ambiente iniciado",
    detalhe: "Dados fictícios carregados com sucesso.",
  },
];

const menu: { id: Secao; nome: string; icone: string }[] = [
  { id: "painel", nome: "Visão geral", icone: "▦" },
  { id: "leads", nome: "Leads", icone: "◎" },
  { id: "conversas", nome: "Conversas", icone: "◇" },
  { id: "arquitetura", nome: "Sobre o projeto", icone: "⌘" },
];

const campo =
  "w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-400";

const painel =
  "rounded-2xl border border-zinc-800 bg-zinc-900";

const botao =
  "rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-black transition hover:bg-emerald-400 disabled:opacity-40";

function responder(texto: string, nome: string) {
  const mensagem = texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (/preco|valor|quanto|mensalidade|plano/.test(mensagem)) {
    return "Temos opções mensais e anuais. Nesta demonstração não realizamos cobranças. Posso apresentar os recursos disponíveis?";
  }

  if (/demonstracao|demo|teste|testar/.test(mensagem)) {
    return "Claro! Podemos explorar um catálogo digital, a organização de pedidos e o painel comercial. Qual recurso você gostaria de conhecer primeiro?";
  }

  if (/contratar|assinar|comprar|pagamento/.test(mensagem)) {
    return "Posso explicar o processo de contratação. Este é um ambiente demonstrativo e nenhuma compra ou cobrança será realizada.";
  }

  if (/whatsapp|instagram|integracao/.test(mensagem)) {
    return "A arquitetura do Atende AI foi desenvolvida para integrar atendimento comercial ao WhatsApp. Nesta versão, a integração é simulada.";
  }

  if (/obrigad|valeu/.test(mensagem)) {
    return "Por nada! Estou à disposição para apresentar mais recursos.";
  }

  return `Entendi, ${nome.split(" ")[0]}! Posso ajudar com informações sobre catálogo digital, atendimento e organização de pedidos. Qual é sua principal necessidade?`;
}

export default function DemoPage() {
  const [leads, setLeads] = useState(leadsIniciais);
  const [mensagens, setMensagens] = useState(mensagensIniciais);
  const [eventos, setEventos] = useState(eventosIniciais);
  const [secao, setSecao] = useState<Secao>("painel");
  const [selecionado, setSelecionado] = useState("2");
  const [busca, setBusca] = useState("");
  const [texto, setTexto] = useState("");
  const [novoLead, setNovoLead] = useState(false);
  const [nome, setNome] = useState("");
  const [empresa, setEmpresa] = useState("");
  const [interesse, setInteresse] = useState("");

  const leadAtual = leads.find((lead) => lead.id === selecionado);

  const filtrados = leads.filter((lead) =>
    `${lead.nome} ${lead.empresa} ${lead.interesse}`
      .toLowerCase()
      .includes(busca.toLowerCase())
  );

  const novos = leads.filter((lead) => lead.status === "novo").length;

  const ativos = leads.filter((lead) =>
    ["conversando", "demonstracao", "negociacao"].includes(lead.status)
  ).length;

  const clientes = leads.filter((lead) => lead.status === "cliente").length;

  const taxa = leads.length
    ? Math.round((clientes / leads.length) * 100)
    : 0;

  function registrarEvento(titulo: string, detalhe: string) {
    const evento = {
      id: crypto.randomUUID(),
      titulo,
      detalhe,
    };

    setEventos((anteriores) => [evento, ...anteriores].slice(0, 8));
  }

  function alterarStatus(id: string, status: Status) {
    setLeads((anteriores) =>
      anteriores.map((lead) =>
        lead.id === id ? { ...lead, status } : lead
      )
    );

    registrarEvento(
      "Status atualizado",
      etapas.find((etapa) => etapa.id === status)?.nome ?? status
    );
  }

  function cadastrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!nome.trim()) return;

    const lead: Lead = {
      id: crypto.randomUUID(),
      nome: nome.trim(),
      empresa: empresa.trim() || "Empresa fictícia",
      interesse: interesse.trim() || "Não informado",
      status: "novo",
    };

    setLeads((anteriores) => [lead, ...anteriores]);
    registrarEvento("Novo lead cadastrado", lead.nome);

    setNome("");
    setEmpresa("");
    setInteresse("");
    setNovoLead(false);
    setBusca("");
    setSecao("leads");
  }

  function abrirConversa(id: string) {
    setSelecionado(id);
    setTexto("");
    setSecao("conversas");
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!texto.trim() || !leadAtual) return;

    const pergunta = texto.trim();

    const novas: Mensagem[] = [
      {
        id: crypto.randomUUID(),
        autor: "cliente",
        texto: pergunta,
      },
      {
        id: crypto.randomUUID(),
        autor: "lia",
        texto: responder(pergunta, leadAtual.nome),
      },
    ];

    setMensagens((anteriores) => ({
      ...anteriores,
      [selecionado]: [
        ...(anteriores[selecionado] ?? []),
        ...novas,
      ],
    }));

    if (leadAtual.status === "novo") {
      setLeads((anteriores) =>
        anteriores.map((lead) =>
          lead.id === selecionado
            ? { ...lead, status: "conversando" }
            : lead
        )
      );
    }

    registrarEvento(
      "Resposta simulada da Lia",
      `Atendimento de ${leadAtual.nome}`
    );

    setTexto("");
  }

  function restaurar() {
    setLeads(leadsIniciais);
    setMensagens(mensagensIniciais);
    setEventos(eventosIniciais);
    setSelecionado("2");
    setSecao("painel");
    setTexto("");
    setBusca("");
    setNome("");
    setEmpresa("");
    setInteresse("");
    setNovoLead(false);
  }

  function renderizarLeads() {
    return (
      <section className={painel}>
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 p-5">
          <div>
            <h2 className="font-semibold">Gerenciamento de leads</h2>
            <p className="mt-1 text-xs text-zinc-400">
              {filtrados.length} contatos fictícios
            </p>
          </div>

          <button
            className={botao}
            onClick={() => setNovoLead(!novoLead)}
            aria-expanded={novoLead}
          >
            {novoLead ? "Cancelar cadastro" : "+ Novo lead"}
          </button>
        </div>

        {novoLead && (
          <form onSubmit={cadastrar} className="grid gap-4 border-b border-zinc-800 p-5">
            <label className="space-y-2 text-sm">
              Nome fictício
              <input
                required
                maxLength={80}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className={campo}
                placeholder="Nome do cliente"
              />
            </label>

            <label className="space-y-2 text-sm">
              Empresa fictícia
              <input
                maxLength={80}
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                className={campo}
                placeholder="Nome da empresa"
              />
            </label>

            <label className="space-y-2 text-sm">
              Interesse
              <input
                maxLength={100}
                value={interesse}
                onChange={(e) => setInteresse(e.target.value)}
                className={campo}
                placeholder="Ex.: catálogo digital"
              />
            </label>

            <button type="submit" className={botao}>
              Cadastrar lead
            </button>
          </form>
        )}

        <div className="p-4">
          <input
            aria-label="Pesquisar leads"
            className={campo}
            placeholder="Pesquisar nome, empresa ou interesse..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>

        <div className="divide-y divide-zinc-800">
          {filtrados.length === 0 && (
            <p className="p-8 text-center text-sm text-zinc-400">
              Nenhum lead encontrado.
            </p>
          )}

          {filtrados.map((lead) => (
            <div
              key={lead.id}
              className="flex flex-wrap items-center gap-3 p-4"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 font-semibold text-emerald-400">
                {lead.nome.charAt(0)}
              </div>

              <div className="min-w-32 flex-1 break-words">
                <p className="text-sm font-semibold">{lead.nome}</p>
                <p className="text-xs text-zinc-400">{lead.empresa}</p>
                <p className="mt-1 text-xs text-zinc-500">{lead.interesse}</p>
              </div>

              <select
                aria-label={`Status de ${lead.nome}`}
                value={lead.status}
                onChange={(e) =>
                  alterarStatus(lead.id, e.target.value as Status)
                }
                className="rounded-lg border border-zinc-700 bg-zinc-950 p-2 text-xs text-zinc-200"
              >
                {etapas.map((etapa) => (
                  <option key={etapa.id} value={etapa.id}>
                    {etapa.nome}
                  </option>
                ))}
              </select>

              <button
                onClick={() => abrirConversa(lead.id)}
                className="rounded-lg border border-emerald-900 px-3 py-2 text-xs font-medium text-emerald-400 hover:bg-emerald-950"
              >
                Conversar
              </button>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100">
      <div className="mx-auto flex max-w-[1800px] flex-col lg:min-h-screen lg:flex-row">

        <aside className="border-b border-zinc-800 bg-zinc-900 p-5 lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0">

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500 font-bold text-black">
              AI
            </div>
            <div>
              <p className="text-xl font-bold">
                Atende <span className="text-emerald-400">AI</span>
              </p>
              <p className="text-xs text-zinc-400">Agente comercial</p>
            </div>
          </div>

          <nav aria-label="Menu da demonstração" className="mt-6 grid grid-cols-2 gap-2 lg:grid-cols-1">
            {menu.map((item) => (
              <button
                key={item.id}
                aria-current={secao === item.id ? "page" : undefined}
                onClick={() => setSecao(item.id)}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                  secao === item.id
                    ? "bg-emerald-500 text-black"
                    : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
                }`}
              >
                <span aria-hidden="true">{item.icone}</span>
                {item.nome}
              </button>
            ))}
          </nav>

          <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
            <p className="text-xs font-semibold text-emerald-400">
              Ambiente demonstrativo
            </p>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Dados fictícios. Nenhuma integração externa é acionada.
            </p>
            <button
              onClick={restaurar}
              className="mt-4 w-full rounded-lg border border-zinc-700 py-2 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              Restaurar demonstração
            </button>
          </div>
        </aside>

        <section className="min-w-0 flex-1 p-4 sm:p-6 xl:p-9">

          <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                Portfólio interativo
              </p>
              <h1 className="mt-2 text-3xl font-bold">
                {menu.find((item) => item.id === secao)?.nome}
              </h1>
              <p className="mt-2 text-sm text-zinc-400">
                Explore os recursos do Atende AI.
              </p>
            </div>

            <span className="rounded-full border border-amber-800 bg-amber-950/40 px-4 py-2 text-xs font-medium text-amber-300">
              Modo demonstração
            </span>
          </header>

          {secao === "painel" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[
                  { titulo: "Novos leads", valor: novos, detalhe: "Aguardando contato" },
                  { titulo: "Em atendimento", valor: ativos, detalhe: "Oportunidades ativas" },
                  { titulo: "Clientes", valor: clientes, detalhe: "Conversões fictícias" },
                  { titulo: "Taxa de conversão", valor: `${taxa}%`, detalhe: "Clientes / leads" },
                ].map((item) => (
                  <div key={item.titulo} className={`${painel} p-5`}>
                    <p className="text-sm text-zinc-400">{item.titulo}</p>
                    <p className="mt-3 text-3xl font-bold text-emerald-400">{item.valor}</p>
                    <p className="mt-2 text-xs text-zinc-500">{item.detalhe}</p>
                  </div>
                ))}
              </div>

              <section className={`${painel} p-5`}>
                <h2 className="font-semibold">Funil comercial</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Distribuição atual das oportunidades
                </p>

                <div className="mt-6 space-y-4">
                  {etapas.map((etapa) => {
                    const quantidade = leads.filter(
                      (lead) => lead.status === etapa.id
                    ).length;

                    return (
                      <div key={etapa.id}>
                        <div className="mb-2 flex justify-between text-sm">
                          <span className="text-zinc-300">{etapa.nome}</span>
                          <span className="font-semibold">{quantidade}</span>
                        </div>

                        <div className="h-2 overflow-hidden rounded-full bg-zinc-800">
                          <div
                            className={`h-full rounded-full transition-all ${etapa.cor}`}
                            style={{
                              width: `${leads.length ? quantidade / leads.length * 100 : 0}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <div className="grid gap-6 xl:grid-cols-[2fr_1fr]">
                {renderizarLeads()}

                <section className={`${painel} self-start p-5`}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="font-semibold">Monitor da Lia</h2>
                    <span className="text-xs text-emerald-400">Simulação local</span>
                  </div>

                  <div aria-live="polite" className="mt-5 space-y-5">
                    {eventos.map((evento) => (
                      <div key={evento.id} className="border-l-2 border-emerald-700 pl-3">
                        <p className="text-sm font-medium">{evento.titulo}</p>
                        <p className="mt-1 break-words text-xs leading-relaxed text-zinc-400">
                          {evento.detalhe}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {secao === "leads" && renderizarLeads()}

          {secao === "conversas" && (
            <div className={`${painel} grid overflow-hidden lg:grid-cols-[260px_1fr]`}>
              <aside className="max-h-72 overflow-y-auto border-b border-zinc-800 lg:max-h-none lg:border-r lg:border-b-0">
                <p className="border-b border-zinc-800 p-4 text-sm font-semibold">
                  Contatos
                </p>

                {leads.map((lead) => (
                  <button
                    key={lead.id}
                    onClick={() => abrirConversa(lead.id)}
                    aria-pressed={lead.id === selecionado}
                    className={`block w-full border-b border-zinc-800 p-4 text-left ${
                      lead.id === selecionado
                        ? "bg-emerald-950/50"
                        : "hover:bg-zinc-800"
                    }`}
                  >
                    <p className="break-words text-sm font-semibold">{lead.nome}</p>
                    <p className="mt-1 break-words text-xs text-zinc-400">{lead.empresa}</p>
                  </button>
                ))}
              </aside>

              <section className="flex min-w-0 flex-col">
                <header className="flex flex-wrap justify-between gap-3 border-b border-zinc-800 p-5">
                  <div>
                    <h2 className="font-semibold">{leadAtual?.nome}</h2>
                    <p className="text-xs text-zinc-400">{leadAtual?.empresa}</p>
                  </div>

                  <span className="text-xs text-emerald-400">
                    Lia — resposta simulada
                  </span>
                </header>

                <div aria-live="polite" className="h-[420px] space-y-4 overflow-y-auto bg-zinc-950/60 p-5">
                  {(mensagens[selecionado] ?? []).length === 0 && (
                    <div className="flex h-full flex-col items-center justify-center text-center">
                      <p className="font-semibold">Inicie uma conversa</p>
                      <p className="mt-2 text-sm text-zinc-400">
                        Escreva como se fosse um cliente.
                      </p>
                    </div>
                  )}

                  {(mensagens[selecionado] ?? []).map((mensagem) => (
                    <div
                      key={mensagem.id}
                      className={`flex ${
                        mensagem.autor === "cliente"
                          ? "justify-end"
                          : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[85%] break-words rounded-2xl p-4 text-sm leading-relaxed ${
                          mensagem.autor === "cliente"
                            ? "rounded-br-sm bg-emerald-500 text-black"
                            : "rounded-bl-sm border border-zinc-700 bg-zinc-900"
                        }`}
                      >
                        <p className="mb-1 text-xs font-bold">
                          {mensagem.autor === "cliente" ? "Cliente" : "Lia"}
                        </p>
                        <p>{mensagem.texto}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-zinc-800 p-4">
                  {[
                    "Qual é o preço?",
                    "Quero uma demonstração",
                    "Funciona com WhatsApp?",
                  ].map((pergunta) => (
                    <button
                      key={pergunta}
                      onClick={() => setTexto(pergunta)}
                      className="rounded-full border border-zinc-700 px-3 py-2 text-xs text-zinc-300 hover:border-emerald-500"
                    >
                      {pergunta}
                    </button>
                  ))}
                </div>

                <form onSubmit={enviar} className="flex flex-col gap-3 p-4 sm:flex-row">
                  <input
                    aria-label="Mensagem fictícia do cliente"
                    maxLength={500}
                    className={campo}
                    value={texto}
                    onChange={(e) => setTexto(e.target.value)}
                    placeholder="Simule uma mensagem do cliente..."
                  />

                  <button disabled={!texto.trim()} type="submit" className={botao}>
                    Enviar
                  </button>
                </form>

                <p className="px-4 pb-4 text-xs text-zinc-500">
                  As respostas são geradas por regras locais, sem chamar um modelo de IA.
                </p>
              </section>
            </div>
          )}

          {secao === "arquitetura" && (
            <div className="space-y-6">
              <section className={`${painel} p-6`}>
                <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                  Full Stack Project
                </p>

                <h2 className="mt-3 text-2xl font-bold">
                  CRM inteligente com integração de IA
                </h2>

                <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-400">
                  O Atende AI foi desenvolvido para centralizar contatos,
                  organizar oportunidades comerciais e automatizar
                  atendimentos por meio de serviços de inteligência artificial.
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {[
                    "Next.js", "React", "TypeScript", "Tailwind CSS",
                    "PostgreSQL", "Supabase Auth", "Python", "Ollama",
                    "Faster Whisper", "Docker", "GitHub Actions",
                  ].map((tecnologia) => (
                    <span key={tecnologia} className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs text-zinc-300">
                      {tecnologia}
                    </span>
                  ))}
                </div>
              </section>

              <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[
                  ["23", "Testes unitários"],
                  ["20", "Testes SQL"],
                  ["27", "Verificações HTTP"],
                  ["3", "Migrations validadas"],
                ].map(([valor, legenda]) => (
                  <div key={legenda} className={`${painel} p-5`}>
                    <p className="text-3xl font-bold text-emerald-400">{valor}</p>
                    <p className="mt-2 text-sm text-zinc-400">{legenda}</p>
                  </div>
                ))}
              </div>

              <section className={`${painel} p-6`}>
                <h2 className="font-semibold">Engenharia e segurança</h2>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {[
                    "Autenticação administrativa com Supabase Auth",
                    "Validação HMAC-SHA256 de webhooks",
                    "Controle de acesso às APIs",
                    "Integridade referencial PostgreSQL",
                    "Testes automatizados e integração contínua",
                    "Separação entre demonstração e ambiente real",
                  ].map((item) => (
                    <div key={item} className="rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-zinc-300">
                      {item}
                    </div>
                  ))}
                </div>

                <p className="mt-5 text-xs leading-relaxed text-zinc-400">
                  Resultados da revisão técnica. A autenticação real,
                  as integrações externas e a aplicação das migrations
                  no banco existente ainda precisam de validação.
                </p>
              </section>

              <section className={`${painel} p-6`}>
                <h2 className="font-semibold">Código-fonte e evidências</h2>

                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href="https://github.com/dinhomendonca-spa/atende-ai/tree/fix/atende-quality"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={botao}
                  >
                    Ver código no GitHub
                  </a>

                  <a
                    href="https://github.com/dinhomendonca-spa/atende-ai/actions"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300"
                  >
                    GitHub Actions
                  </a>

                  <a
                    href="https://portfolio-profissional-gold.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-xl border border-zinc-700 px-4 py-3 text-sm text-zinc-300"
                  >
                    Portfólio profissional
                  </a>
                </div>
              </section>
            </div>
          )}

          <footer className="mt-10 border-t border-zinc-800 py-5 text-center text-xs text-zinc-500">
            Atende AI — Demonstração de projeto full stack
            <p className="mt-2">
              Os dados ficam apenas na memória desta página e são descartados ao recarregar.
            </p>
          </footer>
        </section>
      </div>
    </main>
  );
}