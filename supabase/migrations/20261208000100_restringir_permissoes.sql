BEGIN;

-- Manter RLS habilitado.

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

-- Remover acesso direto de usuarios comuns.

REVOKE ALL PRIVILEGES ON TABLE
    public.leads,
    public.conversas,
    public.mensagens,
    public.follow_ups,
    public.configuracoes
FROM PUBLIC, anon, authenticated;

-- Restringir o papel utilizado pelo backend.

REVOKE ALL PRIVILEGES ON TABLE
    public.leads,
    public.conversas,
    public.mensagens,
    public.follow_ups,
    public.configuracoes
FROM service_role;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
    public.leads,
    public.conversas,
    public.mensagens,
    public.follow_ups,
    public.configuracoes
TO service_role;

COMMIT;