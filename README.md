# StartTI Curadoria (CMS)

Gestor da plataforma do StartTI, um orientador de carreira em tecnologia com IA. A IA gera rascunhos de conteúdo no
serviço Python (`starti-cms-api`), e a curadoria revisa e aprova aqui antes de qualquer coisa chegar às pessoas
(human-in-the-loop).

Nesta versão: login só para contas com perfil de curadoria e a fila de revisão.

- **Angular 22** standalone, zoneless e com signals
- **UI:** Angular Material, responsivo
- **Sessão:** interceptor e guards funcionais, token em memória e renovação por cookie `HttpOnly`; o mesmo token
  vale na API .NET (`/api`) e no serviço de conteúdo (`/cms-api`)
- **Testes:** Vitest

Faz parte de um sistema dividido em repositórios: a API está no `starti-api`, o serviço de conteúdo e IA no
`starti-cms-api`, o app da pessoa usuária no `starti-app`, e as specs, ADRs, roadmap e o compose completo no `starti`.

## Rodando

Com a API em `localhost:5080` e o `starti-cms-api` em `localhost:5090`:

```bash
npm install
npm start
```

Abra http://localhost:4200 e entre com uma conta de curadoria. Detalhes no [`CLAUDE.md`](CLAUDE.md).
