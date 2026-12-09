BEGIN;

CREATE TABLE public.leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nome text NOT NULL,
    empresa text,
    telefone text,
    email text,
    instagram text,
    origem text NOT NULL DEFAULT 'manual',
    status text NOT NULL DEFAULT 'novo',
    interesse text,
    observacoes text,
    ultimo_contato_em timestamptz,
    proximo_follow_up_em timestamptz,
    criado_em timestamptz NOT NULL DEFAULT now(),
    atualizado_em timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT leads_status_check CHECK (
        status IN (
            'novo',
            'conversando',
            'demonstracao',
            'negociacao',
            'cliente',
            'perdido'
        )
    )
);

CREATE TABLE public.conversas (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id uuid NOT NULL
        REFERENCES public.leads(id) ON DELETE CASCADE,
    canal text NOT NULL DEFAULT 'manual',
    status text NOT NULL DEFAULT 'aberta',
    ultima_mensagem_em timestamptz,
    criado_em timestamptz NOT NULL DEFAULT now(),
    atualizado_em timestamptz NOT NULL DEFAULT now(),

    CONSTRAINT conversas_canal_check CHECK (
        canal IN (
            'manual',
            'whatsapp',
            'instagram',
            'facebook',
            'site'
        )
    ),

    CONSTRAINT conversas_status_check CHECK (
        status IN (
            'aberta',
            'aguardando_cliente',
            'aguardando_atendente',
            'finalizada'
        )
    )
);

CREATE TABLE public.mensagens (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    conversa_id uuid NOT NULL
        REFERENCES public.conversas(id) ON DELETE CASCADE,
    direcao text NOT NULL,
    autor text NOT NULL,
    conteudo text NOT NULL,
    criada_em timestamptz NOT NULL DEFAULT now(),
    whatsapp_message_id text,

    CONSTRAINT mensagens_direcao_check CHECK (
        direcao IN ('entrada', 'saida')
    ),

    CONSTRAINT mensagens_autor_check CHECK (
        autor IN ('cliente', 'atendente', 'ia')
    )
);

CREATE TABLE public.follow_ups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id uuid NOT NULL
        REFERENCES public.leads(id) ON DELETE CASCADE,
    descricao text,
    agendado_para timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'pendente',
    criado_em timestamptz NOT NULL DEFAULT now(),
    concluido_em timestamptz,

    CONSTRAINT follow_ups_status_check CHECK (
        status IN (
            'pendente',
            'concluido',
            'cancelado'
        )
    )
);

CREATE TABLE public.configuracoes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nome_negocio text DEFAULT 'Lojas AI',
    nome_produto text DEFAULT 'Lojas AI',
    descricao_produto text,
    link_demonstracao text,
    link_cadastro text,
    preco_mensal numeric,
    preco_anual numeric,
    mensagem_inicial text,
    instrucoes_ia text,
    criado_em timestamptz NOT NULL DEFAULT now(),
    atualizado_em timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_leads_status
ON public.leads (status);

CREATE INDEX idx_leads_follow_up
ON public.leads (proximo_follow_up_em);

CREATE INDEX idx_conversas_lead
ON public.conversas (lead_id);

CREATE INDEX idx_mensagens_conversa
ON public.mensagens (conversa_id);

CREATE INDEX idx_mensagens_data
ON public.mensagens (criada_em);

CREATE UNIQUE INDEX idx_mensagens_whatsapp_message_id
ON public.mensagens (whatsapp_message_id)
WHERE whatsapp_message_id IS NOT NULL;

CREATE INDEX idx_followups_lead
ON public.follow_ups (lead_id);

CREATE INDEX idx_followups_agendado
ON public.follow_ups (agendado_para);

CREATE INDEX idx_followups_status
ON public.follow_ups (status);

ALTER TABLE public.leads
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.conversas
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.mensagens
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.follow_ups
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.configuracoes
ENABLE ROW LEVEL SECURITY;

COMMIT;