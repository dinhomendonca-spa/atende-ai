# Atende AI

[![CI - Atende AI](https://github.com/dinhomendonca-spa/atende-ai/actions/workflows/ci.yml/badge.svg?branch=fix%2Fatende-quality)](https://github.com/dinhomendonca-spa/atende-ai/actions/workflows/ci.yml)

CRM inteligente para automacao de atendimento comercial, gerenciamento de leads e integracao com WhatsApp, utilizando inteligencia artificial executada localmente.

![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1)
![Python](https://img.shields.io/badge/Python-3-3776AB)
![Tests](https://img.shields.io/badge/Automated_checks-43-green)

## Visao geral

O Atende AI centraliza atendimentos comerciais e utiliza uma assistente virtual para auxiliar na qualificacao de leads e na comunicacao com potenciais clientes.

O projeto combina uma aplicacao web full stack com servicos locais de inteligencia artificial e transcricao de audio.

## Funcionalidades

- Dashboard de atendimento comercial.
- Cadastro e gerenciamento de leads.
- Historico de conversas.
- Classificacao comercial de leads.
- Integracao com WhatsApp Cloud API.
- Assistente virtual com Ollama.
- Transcricao de audio com Faster Whisper.
- Monitoramento por Server-Sent Events.
- Configuracoes comerciais personalizaveis.
- Autenticacao administrativa com Supabase Auth.

## Stack tecnologica

| Camada | Tecnologia |
|---|---|
| Front-end | React, Next.js, Tailwind CSS |
| Back-end | Next.js Route Handlers, TypeScript |
| Banco de dados | PostgreSQL, Supabase |
| Autenticacao | Supabase Auth, SSR |
| Inteligencia artificial | Ollama |
| Transcricao | Python, Faster Whisper |
| Mensageria | WhatsApp Cloud API |
| Monitoramento | Server-Sent Events |
| Infraestrutura de testes | Docker |
| Integracao continua | GitHub Actions |

## Arquitetura

```mermaid
flowchart TD
    A[Administrador] --> B[Next.js Dashboard]
    B --> C[Supabase Auth]
    B --> D[APIs protegidas]
    D --> E[(PostgreSQL)]
    F[WhatsApp Cloud API] --> G[Webhook HMAC-SHA256]
    G --> E
    G --> H[API interna de IA]
    H --> I[Ollama local]
    G --> J[Servico Python]
    J --> K[Faster Whisper]
    D --> L[Monitor SSE]
```

## Seguranca

- Validacao HMAC-SHA256 dos webhooks.
- Comparacao criptografica de assinaturas.
- Limite de tamanho do corpo das requisicoes.
- Autenticacao administrativa no servidor.
- Autorizacao por lista de administradores.
- Token exclusivo para comunicacao interna.
- Protecao de paginas administrativas.
- Validacao de caminhos e tamanho dos audios.
- RLS habilitado nas tabelas.
- Migrations para restricao de privilegios.
- Indices unicos para prevenir duplicidades.
- Variaveis de ambiente para credenciais.

## Banco de dados

```mermaid
erDiagram
    LEADS ||--o{ CONVERSAS : possui
    LEADS ||--o{ FOLLOW_UPS : possui
    CONVERSAS ||--o{ MENSAGENS : contem

    LEADS {
        uuid id PK
        text nome
        text telefone
        text status
    }

    CONVERSAS {
        uuid id PK
        uuid lead_id FK
        text canal
        text status
    }

    MENSAGENS {
        uuid id PK
        uuid conversa_id FK
        text autor
        text conteudo
        text whatsapp_message_id
    }

    FOLLOW_UPS {
        uuid id PK
        uuid lead_id FK
        text status
    }

    CONFIGURACOES {
        uuid id PK
        text nome_negocio
        text nome_produto
        numeric preco_mensal
    }
```

As migrations permitem reconstruir a estrutura das cinco tabelas em um banco novo.

## Qualidade e testes

Resultados obtidos durante a revisao tecnica:

| Verificacao | Resultado |
|---|---|
| Testes unitarios Node.js | 23 aprovados |
| Testes HTTP do webhook | 8 aprovados |
| Testes HTTP de autorizacao | 11 aprovados |
| Verificacoes do build | 8 aprovadas |
| Testes SQL | 20 aprovados |
| Total acumulado | 70 verificacoes |
| ESLint | 0 erros |
| TypeScript | 0 erros |
| Auditoria npm | 0 vulnerabilidades na ultima execucao |
| Build Next.js | Aprovado |

Os 23 testes unitarios e 20 testes SQL estao versionados no repositorio.

As 27 verificacoes HTTP foram executadas localmente e ainda nao foram incorporadas integralmente a suite automatizada.

## Instalacao

Requisitos:

- Node.js 26.
- npm.
- Python 3.
- PostgreSQL ou Supabase.
- Ollama para processamento de IA.
- Faster Whisper para transcricao de audio.

```bash
git clone https://github.com/dinhomendonca-spa/atende-ai.git
cd atende-ai
npm ci
```

Configure as variaveis de ambiente antes de iniciar a aplicacao.

## Variaveis de ambiente

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SECRET_KEY=

ADMIN_USER_IDS=
INTERNAL_API_TOKEN=

WHATSAPP_APP_SECRET=
WHATSAPP_ACCESS_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
WHATSAPP_VERIFY_TOKEN=
WHATSAPP_GRAPH_VERSION=

INTERNAL_APP_URL=http://127.0.0.1:3000
```

ADMIN_USER_IDS deve conter os identificadores dos administradores autorizados, separados por virgula.

INTERNAL_API_TOKEN deve ser gerado aleatoriamente, com pelo menos 32 caracteres.

Nunca publique arquivos contendo credenciais reais.

## Executar localmente

```bash
npm run dev
```

Acesse:

http://localhost:3000

O funcionamento completo depende da configuracao do banco, autenticacao, Ollama e servicos de integracao.

## Validacoes

```bash
npm test
npx eslint . --max-warnings 0
npx next typegen
npx tsc --noEmit
npm audit
npm run build
python -m py_compile transcricao_local.py
```

## Integracao continua

O workflow do GitHub Actions contempla:

- Instalacao reproduzivel de dependencias.
- Auditoria npm.
- ESLint.
- TypeScript.
- Testes unitarios.
- Validacao de sintaxe Python.
- Build de producao.
- PostgreSQL isolado.
- Aplicacao das migrations.
- Testes de integridade SQL.

A pipeline nao realiza deploy automatico.

## Limitacoes e proximos passos

O projeto esta em evolucao e nao deve ser considerado pronto para producao.

- Validar autenticacao com sessoes reais.
- Incorporar os testes HTTP ao repositorio.
- Validar transcricao de audio de ponta a ponta.
- Limitar downloads de audio antes da gravacao.
- Tratar conflitos de unicidade no backend.
- Normalizar numeros de telefone.
- Implementar processamento duravel dos webhooks.
- Validar integracoes reais com WhatsApp.
- Preparar demonstracao publica com dados ficticios.

As migrations foram validadas em PostgreSQL isolado. Nao foram aplicadas ao banco de producao existente, que apresenta registros duplicados.

## Autor

**Jadson Freire de Mendonca**

Bacharel em Sistemas de Informacao.

- GitHub: https://github.com/dinhomendonca-spa
- LinkedIn: https://www.linkedin.com/in/jadson-mendonca/
- Portfolio: https://portfolio-profissional-gold.vercel.app/