# StartTI Web: regras do repositório

Front web do StartTI, um orientador de carreira em tecnologia com IA. Este repositório é uma das partes do sistema,
que fica dividido em repositórios na organização:

| Repositório | Papel |
|---|---|
| `starti-web` (este) | Front web Angular |
| `starti-api` | API .NET 10 e conteúdo curado |
| `starti` | Plataforma: specs das sprints, ADRs, Scrum, mapa dos fluxos e o compose do sistema inteiro |

Specs, decisões de arquitetura (ADRs) e o processo ficam no repositório `starti`. O contrato com a API são os
records `XxxResponse` dela; os modelos do front em `src/app/core/**/*.models.ts` espelham esse contrato.

## Estrutura

```
src/app/core/      serviços, estado (NgRx SignalStore) e contratos com a API
src/app/layout/    casca da aplicação (header etc.)
src/app/pages/     uma pasta por tela, carregada sob demanda
```

## Regras

- Angular 22 standalone, zoneless e com signals. Estado compartilhado em SignalStore (ADR 0012).
- **URLs da API sempre relativas** (`/api/...`). Em dev o `proxy.conf.json` encaminha para `localhost:5080`; no
  container, o `nginx.conf` encaminha para o serviço `api`.
- Token de acesso só em memória; o de renovação fica no cookie `HttpOnly` da API (ADR 0005).
- Toda tela nova vem com teste (Vitest) e funciona no celular.
- Fluxo alterado atualiza o mapa dos fluxos (`docs/arquitetura/fluxos.md` no `starti`) na mesma tarefa.
- Sem dados de empregadores ou clientes.

## Como rodar

Com a API rodando (repositório `starti-api`, `docker compose up --build`):

```bash
npm install
npm start          # http://localhost:4200, com proxy para a API em :5080
```

## Verificações (o CI roda as mesmas)

```bash
npx prettier --check "src/**/*.{ts,html,scss}" && npm run build && npm run test:ci
```

## Versão

Quando a versão do `package.json` muda na `main`, o workflow cria a release e publica a imagem
`ghcr.io/<organização>/starti-web`.
