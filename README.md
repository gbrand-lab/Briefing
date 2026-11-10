# GBRAND Briefing — front-end

Next.js 15 (App Router) · React 19 · TypeScript · Tailwind · Zod + React Hook Form · Lucide.

## Rodar
```bash
npm install
npm run dev        # http://localhost:3000  → /admin
npm run build && npm start
npm test           # validação, CSV e fluxo de dados (16 testes)
```
Login de demonstração: qualquer e-mail válido + senha com 6+ caracteres.
Em **Configurações → Carregar demonstração** há clientes e briefings fictícios.

## Rotas
| Rota | O que é |
|---|---|
| `/briefing/[token]` | Portal do cliente: boas-vindas, 5 etapas, revisão, envio, conclusão |
| `/admin/login` | Acesso administrativo |
| `/admin` | Visão geral (indicadores, respostas recentes, clientes aguardando) |
| `/admin/clientes`, `/admin/clientes/[id]` | Cadastro, busca/filtro, arquivar, histórico, comparação |
| `/admin/briefings`, `/admin/briefings/[id]` | Criar, link, revogar/regenerar, reabrir, arquivar |
| `/admin/respostas`, `/admin/respostas/[id]` | Respostas por bloco, copiar, CSV, imprimir/PDF, observações internas |
| `/admin/comparar?a=&b=` | Duas produções lado a lado |

## Persistência provisória (sem backend)
Tudo é guardado no `localStorage` do navegador. **Consequência:** o link do cliente só abre no mesmo
navegador em que o admin o criou. A integração com servidor é feita em um único ponto:

- `lib/api.ts` — todas as escritas (criar/editar, token, rascunho, envio único). Troque o corpo por chamadas HTTP mantendo as assinaturas.
- `lib/store.ts` + `lib/selectors.ts` — leituras (hoje via `useDB()`); troque por fetch/SWR.
- `lib/auth.ts` — sessão de demonstração; troque por Supabase Auth/NextAuth.
- `lib/briefing-template.ts` — modelo versionado (15 perguntas). No backend, guarde-o como `briefing_templates.schema`.

Regras que o servidor deve reforçar (já modeladas em `lib/api.ts`): token aleatório guardado só como hash,
validação do envio contra o template, envio único, arquivar em vez de excluir, reabertura explícita,
rate limit nos endpoints públicos, RLS no banco.

## Variáveis opcionais
`NEXT_PUBLIC_PRIVACY_EMAIL` — e-mail de privacidade exibido no texto LGPD do portal.
