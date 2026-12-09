BEGIN;

-- Impedir duplicidade de telefones preenchidos.

CREATE UNIQUE INDEX IF NOT EXISTS
    idx_leads_telefone_unico
ON public.leads (telefone)
WHERE telefone IS NOT NULL
  AND BTRIM(telefone) <> '';

-- Permitir apenas uma conversa ativa
-- por lead e canal de atendimento.

CREATE UNIQUE INDEX IF NOT EXISTS
    idx_conversas_ativas_unicas
ON public.conversas (lead_id, canal)
WHERE status <> 'finalizada';

COMMIT;