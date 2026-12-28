# AGENTS.md

## Projeto

Projeto de estudo do [curso.dev/ia](https://curso.dev/ia): um clone do [TabNews](https://www.tabnews.com.br) (site brasileiro de notícias e discussões para programadores), construído passo a passo seguindo o curso.

Convenções:

- Todo texto de UI e metadata em português brasileiro (`<html lang="pt-BR">`).
- Identificadores no código também em português (ex.: `mostrarMensagem`, `botaoRef`).
- Toda rota precisa de um teste E2E que acessa o servidor e o banco de dados de verdade (sem mocks).

## Comandos

- `npm run dev` — inicia o servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — serve o build de produção
- `npm test` — faz o build, sobe o servidor de produção, roda os testes de integração com Vitest e encerra o servidor
- `npm run services:up` — sobe o banco Postgres local em container Docker
- `npm run services:stop` — para o container do banco
- `npm run services:down` — remove o container e a rede (mantém o volume de dados)
- `npm run lint` — verifica problemas de lint com ESLint
- `npm run format` — formata os arquivos com Prettier
- `npm run format:check` — verifica a formatação com Prettier sem alterar arquivos

Antes de rodar lint ou testes, verifique os scripts existentes no `package.json` — não presuma que estejam configurados.

Versão do Node definida em `.nvmrc`.

## Arquitetura

- Next.js com App Router, React e TypeScript em modo `strict`. Todas as rotas ficam em `app/`.
- `app/layout.tsx` é o layout raiz; define a metadata e importa o CSS global.
- Estilos em CSS puro (`app/globals.css`), sem framework de estilos nem biblioteca de componentes.
- Testes de integração em `tests/` com Vitest; `tests/configuracao-global.ts` sobe o servidor de produção em uma porta livre e o encerra ao final.
- `tsconfig.json` não define alias de importação; use caminhos relativos.
- Banco local: Postgres 19.0 em container Docker definido em `infra/compose.yaml`; as credenciais ficam em `.env.development` (ignorado pelo git, contém `DATABASE_URL`). Os dados persistem no volume `clone-tabnews-ia_postgres_data`.
- Acesso ao banco em `infra/banco-de-dados.ts` via `pg`, usando `DATABASE_URL`.
- Testes E2E acessam o servidor real e o banco real; `tests/ambiente.ts` carrega o `.env.development` (ou usa variáveis já definidas no ambiente, como no CI).
