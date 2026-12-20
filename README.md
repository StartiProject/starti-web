# StartTI Web

Front web do StartTI, um orientador de carreira em tecnologia com IA: cadastro, diagnóstico de perfil em etapas e perfil
de afinidades.

- **Angular 22** standalone, zoneless e com signals
- **Estado:** NgRx SignalStore
- **UI:** Angular Material, responsivo (diagnóstico em stepper vertical no celular)
- **Sessão:** interceptor e guards funcionais, token em memória e renovação por cookie `HttpOnly`
- **Testes:** Vitest

Faz parte de um sistema dividido em repositórios: a API está no `starti-api`, e as specs, ADRs, roadmap e o compose
completo estão no `starti`.

## Rodando

Com a API no ar em `localhost:5080`:

```bash
npm install
npm start
```

Abra http://localhost:4200. Detalhes no [`CLAUDE.md`](CLAUDE.md).
