# StartTI Curadoria (CMS): regras do repositório

CMS do StartTI, um orientador de carreira em tecnologia com IA: a mesa de revisão onde a curadoria aprova o que a IA
gerou antes de chegar às pessoas. Só contas com perfil `curator` entram (ADR 0016). Este repositório é uma das partes
do sistema, que fica dividido em repositórios na organização:

| Repositório | Papel |
|---|---|
| `starti-web` (este, a renomear para `starti-cms`) | CMS da curadoria em Angular |
| `starti-app` | App da pessoa usuária em Expo (web e celular) |
| `starti-api` | API .NET 10: contas, diagnóstico, planos |
| `starti-cms-api` | Serviço Python de conteúdo e IA |
| `starti` | Plataforma: specs das sprints, ADRs, Scrum, mapa dos fluxos e o compose do sistema inteiro |

Specs, decisões de arquitetura (ADRs) e o processo ficam no repositório `starti`. O contrato com as APIs são os
modelos de resposta delas; os modelos do front em `src/app/core/**/*.models.ts` espelham esse contrato.

## Estrutura

```
src/app/core/      serviços e contratos com as APIs
src/app/layout/    casca da aplicação (header etc.)
src/app/pages/     uma pasta por tela, carregada sob demanda
```

## Regras

- Angular 22 standalone, zoneless e com signals. Quando houver estado compartilhado entre telas, ele vai para
  SignalStore (ADR 0012); hoje não há, e o pacote saiu junto com as telas da pessoa usuária.
- **URLs das APIs sempre relativas:** `/api/...` (API .NET) e `/cms-api/...` (serviço Python). Em dev o
  `proxy.conf.json` encaminha para `localhost:5080` e `localhost:5090`; no container, o `nginx.conf` encaminha para
  os serviços `api` e `cms-api`.
- Token de acesso só em memória; o de renovação fica no cookie `HttpOnly` da API (ADR 0005). O interceptor manda o
  mesmo token para `/api` e `/cms-api`, e para nenhum outro destino.
- **Só curadoria:** toda rota logada usa `authGuard` e `curatorGuard`. Conta comum tem a sessão encerrada e volta
  para `/entrar?motivo=sem-acesso`. Telas da pessoa usuária ficam no `starti-app`, nunca aqui.
- Toda tela nova vem com teste (Vitest) e funciona no celular.
- Fluxo alterado atualiza o mapa dos fluxos (`docs/arquitetura/fluxos.md` no `starti`) na mesma tarefa.
- Sem dados de empregadores ou clientes.

## Como rodar

Com a API (repositório `starti-api`) e o serviço de conteúdo (`starti-cms-api`) rodando, cada um com
`docker compose up --build`:

```bash
npm install
npm start          # http://localhost:4200, com proxy para :5080 e :5090
```

## Verificações (o CI roda as mesmas)

```bash
npx prettier --check "src/**/*.{ts,html,scss}" && npm run build && npm run test:ci
```

## Versão

Quando a versão do `package.json` muda na `main`, o workflow cria a release e publica a imagem
`ghcr.io/<organização>/starti-web`.
