BEGIN;

CREATE FUNCTION pg_temp.verificar(
    condicao boolean,
    descricao text
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    IF condicao IS DISTINCT FROM true THEN
        RAISE EXCEPTION 'FALHA: %', descricao;
    END IF;

    RAISE NOTICE '[OK] %', descricao;
END;
$$;

-- Estrutura e seguranca

SELECT pg_temp.verificar(
    (SELECT COUNT(*) = 5
     FROM pg_tables
     WHERE schemaname = 'public'
       AND tablename IN (
           'leads', 'conversas', 'mensagens',
           'follow_ups', 'configuracoes'
       )),
    '01 - Cinco tabelas existentes'
);

SELECT pg_temp.verificar(
    (SELECT COUNT(*) = 5
     FROM pg_tables
     WHERE schemaname = 'public'
       AND rowsecurity = true),
    '02 - RLS habilitado nas cinco tabelas'
);

SELECT pg_temp.verificar(
    NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND has_table_privilege(
              'anon',
              format('%I.%I', schemaname, tablename),
              'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
          )
    ),
    '03 - Anon sem permissoes nas tabelas'
);

SELECT pg_temp.verificar(
    NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND has_table_privilege(
              'authenticated',
              format('%I.%I', schemaname, tablename),
              'SELECT, INSERT, UPDATE, DELETE, TRUNCATE, REFERENCES, TRIGGER'
          )
    ),
    '04 - Authenticated sem permissoes nas tabelas'
);

SELECT pg_temp.verificar(
    NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND has_table_privilege(
              'service_role',
              format('%I.%I', schemaname, tablename),
              'TRUNCATE, REFERENCES, TRIGGER'
          )
    ),
    '05 - Service role sem privilegios excessivos'
);

SELECT pg_temp.verificar(
    NOT EXISTS (
        SELECT 1
        FROM pg_tables
        WHERE schemaname = 'public'
          AND (
              NOT has_table_privilege(
                  'service_role',
                  format('%I.%I', schemaname, tablename),
                  'SELECT'
              )
              OR NOT has_table_privilege(
                  'service_role',
                  format('%I.%I', schemaname, tablename),
                  'INSERT'
              )
              OR NOT has_table_privilege(
                  'service_role',
                  format('%I.%I', schemaname, tablename),
                  'UPDATE'
              )
              OR NOT has_table_privilege(
                  'service_role',
                  format('%I.%I', schemaname, tablename),
                  'DELETE'
              )
          )
    ),
    '06 - Service role com permissoes CRUD'
);

-- Testes de integridade

DO $$
DECLARE
    lead_id_teste uuid;
    conversa_id_teste uuid;
BEGIN

    INSERT INTO public.leads (nome, telefone)
    VALUES ('Cliente Ficticio', '5500000000001')
    RETURNING id INTO lead_id_teste;

    PERFORM pg_temp.verificar(
        lead_id_teste IS NOT NULL,
        '07 - Cadastro de lead valido'
    );

    BEGIN
        INSERT INTO public.leads (nome, telefone)
        VALUES ('Duplicado', '5500000000001');

        RAISE EXCEPTION 'Telefone duplicado aceito';
    EXCEPTION
        WHEN unique_violation THEN
            RAISE NOTICE '[OK] 08 - Telefone duplicado rejeitado';
    END;

    INSERT INTO public.leads (nome)
    VALUES ('Sem telefone 1'), ('Sem telefone 2');

    RAISE NOTICE '[OK] 09 - Leads sem telefone permitidos';

    INSERT INTO public.conversas (lead_id, canal)
    VALUES (lead_id_teste, 'whatsapp')
    RETURNING id INTO conversa_id_teste;

    RAISE NOTICE '[OK] 10 - Conversa valida criada';

    BEGIN
        INSERT INTO public.conversas (lead_id, canal)
        VALUES (lead_id_teste, 'whatsapp');

        RAISE EXCEPTION 'Conversa duplicada aceita';
    EXCEPTION
        WHEN unique_violation THEN
            RAISE NOTICE '[OK] 11 - Conversa ativa duplicada rejeitada';
    END;

    INSERT INTO public.conversas (
        lead_id, canal, status
    )
    VALUES (
        lead_id_teste, 'whatsapp', 'finalizada'
    );

    RAISE NOTICE '[OK] 12 - Historico de conversas permitido';

    INSERT INTO public.conversas (lead_id, canal)
    VALUES (lead_id_teste, 'manual');

    RAISE NOTICE '[OK] 13 - Conversa em outro canal permitida';

    INSERT INTO public.mensagens (
        conversa_id, direcao, autor,
        conteudo, whatsapp_message_id
    )
    VALUES (
        conversa_id_teste, 'entrada', 'cliente',
        'Mensagem ficticia', 'wamid.teste.001'
    );

    RAISE NOTICE '[OK] 14 - Mensagem valida registrada';

    BEGIN
        INSERT INTO public.mensagens (
            conversa_id, direcao, autor,
            conteudo, whatsapp_message_id
        )
        VALUES (
            conversa_id_teste, 'entrada', 'cliente',
            'Duplicada', 'wamid.teste.001'
        );

        RAISE EXCEPTION 'Mensagem duplicada aceita';
    EXCEPTION
        WHEN unique_violation THEN
            RAISE NOTICE '[OK] 15 - Mensagem WhatsApp duplicada rejeitada';
    END;

    BEGIN
        INSERT INTO public.leads (nome, status)
        VALUES ('Teste', 'status-invalido');

        RAISE EXCEPTION 'Status invalido aceito';
    EXCEPTION
        WHEN check_violation THEN
            RAISE NOTICE '[OK] 16 - Status invalido rejeitado';
    END;

    BEGIN
        INSERT INTO public.conversas (lead_id)
        VALUES (gen_random_uuid());

        RAISE EXCEPTION 'Conversa orfa aceita';
    EXCEPTION
        WHEN foreign_key_violation THEN
            RAISE NOTICE '[OK] 17 - Conversa sem lead rejeitada';
    END;

    BEGIN
        INSERT INTO public.mensagens (
            conversa_id, direcao, autor, conteudo
        )
        VALUES (
            conversa_id_teste,
            'entrada',
            'autor-invalido',
            'Teste'
        );

        RAISE EXCEPTION 'Autor invalido aceito';
    EXCEPTION
        WHEN check_violation THEN
            RAISE NOTICE '[OK] 18 - Autor invalido rejeitado';
    END;

    DELETE FROM public.leads
    WHERE id = lead_id_teste;

    PERFORM pg_temp.verificar(
        NOT EXISTS (
            SELECT 1
            FROM public.conversas
            WHERE lead_id = lead_id_teste
        ),
        '19 - Integridade referencial das conversas'
    );

    PERFORM pg_temp.verificar(
        NOT EXISTS (
            SELECT 1
            FROM public.mensagens
            WHERE conversa_id = conversa_id_teste
        ),
        '20 - Integridade referencial das mensagens'
    );

END;
$$;

ROLLBACK;