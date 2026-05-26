# CLAUDE.md

Este arquivo orienta o Claude Code (e outras IAs) ao trabalhar neste repositório frontend. Ele define princípios, padrões e práticas obrigatórias. **Estas diretrizes têm precedência sobre soluções "rápidas" ou "convenientes".**

Este projeto é o frontend que consome a API em `apiBozzis` (.NET 10). Toda regra de negócio, autorização e validação **definitiva** vive no backend.

---

## 1. Stack Tecnológica

- **Build/Bundler:** Vite 7
- **Linguagem:** TypeScript 5.9 (modo estrito obrigatório, sem `any` implícito)
- **UI Framework:** React 19
- **Estilização:** Tailwind CSS 4 + `@tailwindcss/vite`
- **Component Library:** shadcn/ui (style `radix-nova`, baseColor `neutral`, primitivos via `radix-ui`)
- **Ícones:** `lucide-react`
- **Fontes:** `@fontsource-variable/inter`
- **Utilitários CSS:** `clsx`, `tailwind-merge`, `class-variance-authority`, `tw-animate-css`
- **Linting/Formatação:** ESLint 9 (flat config) + Prettier 3 + `prettier-plugin-tailwindcss`
- **Autenticação:** Firebase Web SDK **apenas** para obter o ID Token (Google OAuth + Email Link). A sessão real é estabelecida pelo backend.
- **HTTP Client:** `fetch` nativo encapsulado em um cliente próprio (`src/lib/api/client.ts`). Não adicionar Axios sem justificativa.
- **Estado de servidor:** TanStack Query (React Query) v5. Wiring está em `src/lib/query/`. Regras na seção §5.
- **Estado de UI:** `useState`/`useReducer`/Context. **Não** usar Redux/Zustand/Jotai sem justificativa explícita.
- **Roteamento:** React Router (a definir — não adicionar antes da primeira tela com rota).
- **Forms:** React Hook Form + Zod (a adicionar quando houver primeiro formulário real).

> **Não adicionar dependência nova sem justificar.** Se for IA propondo uma lib, justifique por escrito antes de instalar.

---

## 2. Princípios Fundamentais (não-negociáveis)

1. **O frontend é hostil ao próprio frontend.** Qualquer regra de negócio crítica é repetida no backend. Validação no front é UX, não segurança.
2. **Nunca armazene segredos no front.** Não existe segredo seguro no browser. Chaves de API públicas (Firebase Web API Key) **não são** segredos — são identificadores. Service-account keys, credenciais de banco, secrets de OAuth: **nunca** no front.
3. **Falhe de forma segura.** Em caso de erro inesperado, mostre mensagem genérica. Não revele detalhes do backend.
4. **Explícito > implícito.** Tipos explícitos em fronteiras (API, props públicas). Convenções devem ser óbvias.
5. **YAGNI + KISS.** Não implemente abstrações antes do segundo caso de uso real.
6. **Acessibilidade não é opcional.** Componentes interativos têm role/aria/keyboard. shadcn/Radix já entrega a base — não a quebre.
7. **Performance é feature.** Bundle, imagens, requests. Mediu? Justifique.

---

## 3. Arquitetura e Organização

### 3.1 Estrutura de pastas

```
src/
 ├── app/                # entry-points (App.tsx, providers, router)
 ├── pages/              # screens roteadas (1 pasta por rota)
 ├── features/           # módulos por domínio (auth, profile, archives, ...)
 │   └── <feature>/
 │       ├── components/
 │       ├── hooks/
 │       ├── api/        # chamadas tipadas ao backend
 │       └── types.ts
 ├── components/
 │   ├── ui/             # shadcn (gerados via CLI — não editar à mão)
 │   └── shared/         # nossos componentes reutilizáveis
 ├── lib/
 │   ├── api/            # cliente HTTP, interceptors, tipos compartilhados
 │   ├── firebase/       # init do SDK + helpers (obter idToken, signOut)
 │   ├── auth/           # store de sessão, hooks de auth
 │   └── utils.ts        # cn(), helpers puros
 ├── hooks/              # hooks genéricos cross-feature
 ├── assets/
 └── index.css           # Tailwind layer base
```

### 3.2 Regras de organização

- **1 feature = 1 pasta.** Componentes, hooks e tipos da feature ficam juntos.
- **`components/ui/` é território do shadcn CLI.** Não edite arquivos gerados sem necessidade real; prefira composição em `components/shared/`.
- **Páginas são finas.** Página orquestra: chama hooks de feature, renderiza componentes. Lógica de fetch/transform fica em hooks dedicados.
- **Imports absolutos via alias `@/`** (já configurado em `tsconfig`).
- **Barrel files (`index.ts`) com moderação.** Só na borda pública de uma feature/lib, não em todas as pastas.

### 3.3 Padrões de componente

- **Functional components**, sem `React.FC` (usar assinatura `function Foo(props: FooProps)`).
- **Props tipadas explicitamente** com `type` ou `interface`. Sem `any`, sem `unknown` sem narrow.
- **Composição > configuração.** Antes de adicionar a 5ª prop booleana, divida o componente.
- **Acessibilidade:** labels associados, foco visível, `aria-*` quando o semântico não cobre. Radix já cuida — não desligue.
- **Estilização:** Tailwind direto no JSX. Para variantes/condicionais use `cva` + `cn(...)`. Evite CSS-in-JS.

### 3.4 Hooks e estado

- **Hook customizado por intenção**, não por implementação. `useCurrentUser()`, `useArchives()` — não `useFetchUserApi()`.
- **Estado de servidor:** será TanStack Query. **Não** sincronize manualmente cache de fetch com `useState`/`useEffect`.
- **Context apenas para cross-cutting global** (tema, sessão). Não meta domínio inteiro num Context.
- **Sem `useEffect` pra derivar valor.** Derive no render. `useEffect` é pra side effect com sistema externo.

---

## 4. Segurança (LEIA COM ATENÇÃO)

### 4.1 Princípio Zero: o front não é fonte de verdade

- Validação de form é **UX**. A validação que conta acontece no backend.
- Esconder um botão pra usuário não-admin é UX. A proteção real é o backend rejeitar a request.
- Roles vindas do backend (lista de inteiros, conforme `User.Roles`) são usadas pra **renderizar** UI, nunca pra liberar dado sensível que o backend não filtrou.

### 4.2 Autenticação (Firebase + Backend)

- Fluxo:
  1. Front abre modal do Firebase (Google OAuth ou Email Link).
  2. Firebase devolve ID Token.
  3. Front manda o ID Token pro backend (`POST /auth/google` ou `/auth/magic-link/verify`).
  4. Backend valida, retorna a sessão (dados do usuário).
- **Toda chamada autenticada** envia o ID Token no header `Authorization: Bearer <token>`.
- **Renovação:** use `getIdToken(true)` do Firebase quando o backend retornar `401` (com retry **único** — evite loop). Cliente HTTP centraliza isso.
- **Logout:** chama `signOut()` do Firebase **e** limpa estado local. Não confie em só uma das duas.
- **Persistência:** padrão do Firebase (`indexedDBLocalPersistence`). **Não** salve ID Token em `localStorage` nem em cookie acessível por JS.

### 4.3 Armazenamento de dados no browser

| Onde | Quando usar | Quando NÃO usar |
|---|---|---|
| Memória (state/context) | Sempre que possível | — |
| `sessionStorage` | Preferência de UI da aba atual | Tokens, PII |
| `localStorage` | Preferências persistentes não-sensíveis (tema, idioma) | Tokens, PII, dados de domínio |
| Cookies | Cookies de sessão httpOnly **vindos do backend** | Qualquer coisa que JS escreve |
| IndexedDB | Cache pesado (offline-first, se aplicável) | Tokens em texto puro |

**Nunca** logue token no `console.log`.

### 4.4 Variáveis de ambiente

- Use `.env.local` (gitignored). Commits **somente** `.env.example` com placeholders.
- Vite expõe **apenas** variáveis com prefixo `VITE_`. Tudo que tem `VITE_` é **público** (vai pro bundle, qualquer um inspeciona). Trate como tal.
- **Permitido em `VITE_*`:** Firebase Web API Key (é identificador), URL do backend, project ID.
- **Proibido em `VITE_*`:** qualquer secret real, service account, chave de banco, client secret de OAuth.

### 4.5 Proteção contra ataques comuns

- **XSS:** React escapa por padrão. **Nunca** use `dangerouslySetInnerHTML` com input do usuário sem sanitização (DOMPurify). Evite sempre que possível.
- **Clickjacking:** o backend já manda `X-Frame-Options: DENY`. Não monte iframes do nosso app dentro de terceiros.
- **CSRF:** com `Authorization: Bearer` (não cookie de sessão), o risco é baixo. Se um dia entrar cookie httpOnly, exigir CSRF token.
- **Open redirect:** ao redirecionar pós-login (magic link `continueUrl`), valide contra whitelist. **Nunca** redirecione pra URL arbitrária vinda de query string sem checar.
- **CSP:** configure Content-Security-Policy em produção via headers do servidor estático (Cloudflare/Nginx/Vercel). Mínimo: `default-src 'self'`, `script-src 'self'` + nonces, `connect-src` com nossa API e Firebase.
- **HTTPS only em produção.** HSTS via header do host.
- **Subresource Integrity (SRI):** se carregar scripts de CDN, use atributo `integrity`.

### 4.6 Dependências

- **Audite antes de instalar.** Olhe downloads semanais, último commit, número de mantenedores. Pacote de 1 mantenedor inativo = não instala.
- **`npm audit`** no CI. Vulnerabilidades altas/críticas bloqueiam merge.
- **Renovate/Dependabot** atualizando dependências semanalmente.
- **Lockfile commitado** (`package-lock.json`). Nunca delete.
- **Não use `npm install` sem `--save-exact`** para libs sensíveis (Firebase, auth). Pin de versão é vida.

### 4.7 Logging e telemetria

- **Nunca** logue: tokens, senhas, PII completa (CPF/CNPJ, e-mail completo em telemetria pública).
- Em dev, ok `console.log`. Em prod, **remova** ou use logger condicional.
- Erros via boundary (`ErrorBoundary`) que envia pro Sentry/equivalente com `userId` (não PII).

---

## 5. TanStack Query (React Query)

Wiring base: `src/lib/query/queryClient.ts` (instância única) + `QueryClientProvider` em `App.tsx`. Cache é limpo automaticamente no logout via `QueryCacheLogoutBridge`.

### 5.1 Quando usar — e quando NÃO

| Caso | Ferramenta |
|---|---|
| GET de dados do servidor (perfil, listas, detalhes) | `useQuery` |
| Mutação que afeta cache (criar, editar, deletar recurso) | `useMutation` + `invalidateQueries` |
| Paginação, infinite scroll | `useInfiniteQuery` |
| Estado de sessão / autenticação | **NÃO** — usar `AuthContext` (Firebase tem máquina de estado própria) |
| Estado local de UI (modal aberto, valor de input) | **NÃO** — `useState`/`useReducer` |
| Estado de URL (filtros, paginação na barra) | **NÃO** — `useSearchParams` do React Router |
| One-off action sem cache (ex: enviar log) | **NÃO** — chamar o `apiClient` direto |

### 5.2 Convenção de query keys

Chaves **hierárquicas**, sempre como array, do mais genérico ao mais específico:

```ts
// src/features/archives/queryKeys.ts
export const archiveKeys = {
  all: ["archives"] as const,
  lists: () => [...archiveKeys.all, "list"] as const,
  list: (filters: ArchiveFilters) => [...archiveKeys.lists(), filters] as const,
  details: () => [...archiveKeys.all, "detail"] as const,
  detail: (id: string) => [...archiveKeys.details(), id] as const,
}
```

Vantagem: `invalidateQueries({ queryKey: archiveKeys.lists() })` invalida todas as listas (com qualquer filtro) sem afetar detalhes.

### 5.3 Hooks por feature (sempre)

**Nunca** chame `useQuery` direto no componente. Encapsule em um hook tipado por feature:

```ts
// src/features/archives/hooks/useArchives.ts
export function useArchives(filters: ArchiveFilters) {
  return useQuery({
    queryKey: archiveKeys.list(filters),
    queryFn: ({ signal }) => listArchives(filters, signal),
  })
}
```

Sempre propague o `signal` pro `apiClient` (já suporta `AbortSignal`) — cancela requests órfãs quando o componente desmonta.

### 5.4 Mutações: padrão fixo

```ts
export function useDeleteArchive() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteArchive(id),
    onSuccess: (_data, id) => {
      qc.invalidateQueries({ queryKey: archiveKeys.lists() })
      qc.removeQueries({ queryKey: archiveKeys.detail(id) })
    },
  })
}
```

Regra: toda mutação **invalida** o que pode ter mudado no servidor. Esqueceu = bug sutil de UI desatualizada.

### 5.5 Defaults do projeto (já configurados)

- `staleTime: 60s` — não refetcha o que foi buscado recentemente.
- `gcTime: 5min` — descarta cache não-usado.
- `refetchOnWindowFocus: false` — evita refetch ao trocar de aba (irritante na maioria dos casos; ligue por hook quando fizer sentido).
- `retry`: 2 tentativas para queries, **nunca** para 4xx (cliente errou — não vai melhorar). Mutações **não** retentam por padrão.

Não brigue com os defaults. Override pontual por hook quando justificado.

### 5.6 Otimistic updates

Use **só quando** a UX merece (ações instantâneas tipo curtir, marcar lido). Padrão completo: `onMutate` snapshota, `onError` rollback, `onSettled` invalida. Em todo resto, simplesmente espere a resposta — é menos código e menos bugs.

### 5.7 Suspense

**Não** usar `useSuspenseQuery` por enquanto. Vamos avaliar quando o React 19 estabilizar o uso geral de Suspense neste projeto.

### 5.8 Devtools

`ReactQueryDevtools` está montado **apenas em dev** (`import.meta.env.DEV`). Não exportar pro bundle de produção.

### 5.9 Logout limpa cache

O `QueryCacheLogoutBridge` (em `src/lib/query/`) faz `queryClient.clear()` quando o user muda de "definido" pra "null". Não adicione lógica de cleanup manual em components — confie no bridge.

---

## 6. Cliente HTTP e Integração com o Backend

### 5.1 Princípios

- **Um único cliente** em `src/lib/api/client.ts`. Tudo passa por ele.
- **Tipagem ponta-a-ponta:** request e response tipados por endpoint. Sem `any`.
- **Erros padronizados:** o backend retorna `ProblemDetails` (RFC 7807). O cliente normaliza em um `ApiError` tipado com `code`, `status`, `message`.
- **Cancellation:** todo fetch propaga `AbortSignal`.

### 5.2 Padrão de chamada (estrutura sugerida)

```ts
// src/features/auth/api/signInWithGoogle.ts
import { apiClient } from "@/lib/api/client";

export type GoogleLoginRequest = { idToken: string };
export type AuthSessionResponse = { user: UserResponse };

export function signInWithGoogle(req: GoogleLoginRequest, signal?: AbortSignal) {
  return apiClient.post<AuthSessionResponse>("/auth/google", req, { signal });
}
```

### 5.3 Regras

- **Nunca** `fetch` direto fora do cliente. Centralize headers, base URL, refresh de token, normalização de erro.
- **Não exponha** detalhes do backend (`error.detail` cru) na UI. Mapeie `error.code` → mensagem amigável.
- **Idempotência:** para operações sensíveis (criar arquivo, pagamento futuro), envie header `Idempotency-Key` com UUID.
- **Sem retry automático em mutations.** Retry apenas em GETs e em refresh de token.

---

## 7. Routing, Layout e Breadcrumb

Roteamento com **React Router** v7 (data router). Configuração em `src/app/router.tsx`.

### 7.1 Estrutura

- Páginas em `src/pages/*Page.tsx`. Cada `Page` é "fina": orquestra hooks, renderiza componentes da `features/*`.
- Layouts em `src/components/layouts/`. O `AuthenticatedLayout` envelopa todas as rotas protegidas com `SidebarProvider` + `AppSidebar` + header sticky + `<Outlet />`.
- Guardas em `src/routes/PublicRoute.tsx` e `src/routes/ProtectedRoute.tsx` decidem redirect baseado em `useAuth().status`.

### 7.2 Breadcrumb por route handle

O breadcrumb é renderizado pelo `AppBreadcrumb` (em `src/components/shared/`) lendo `useMatches()`. Cada rota declara o que mostrar no campo `handle`:

```ts
{
  path: "/profile",
  element: <ProfilePage />,
  handle: handle({ breadcrumb: "Perfil" }),
}
```

Para rotas com hierarquia, retorne um array:

```ts
{
  path: "/projects/example",
  element: <ProjectExamplePage />,
  handle: handle({
    breadcrumb: [
      { label: "Projetos", to: "/projects/example" },
      { label: "Projeto exemplo" }, // último, sem `to` → vira BreadcrumbPage
    ],
  }),
}
```

Para breadcrumb dinâmico (ex.: nome de um recurso carregado), use função:

```ts
handle: handle({ breadcrumb: (match) => `Cliente #${match.params.id}` })
```

### 7.3 Regras obrigatórias ao criar/editar rota

1. **Toda rota dentro do `AuthenticatedLayout` declara `handle.breadcrumb`.** Sem isso, o breadcrumb fica vazio naquela página.
2. Use o helper `handle(...)` (definido em `router.tsx`) — ele dá type safety vs digitar `handle: {...}` cru.
3. Rotas pai sem `element` próprio (puramente organizacionais) também podem ter `handle.breadcrumb` para contribuir com o caminho — útil pra rotas tipo `/settings` que agregam várias páginas.
4. Quando adicionar **link novo no `AppSidebar`** (`navMain`/`navProjects`), garanta que a rota correspondente existe e tem `handle.breadcrumb` configurado. Sem rota = link quebrado; sem `handle` = breadcrumb vazio.
5. Páginas públicas (login, callback de magic link, 404) **não** precisam de `handle.breadcrumb` — não passam pelo `AuthenticatedLayout`.

### 7.4 Layout: header não some

O `<header>` da `AuthenticatedLayout` é `sticky top-0 z-10` e o `<main>` tem `overflow-y-auto`. Conteúdo longo rola dentro do main; o toggle da sidebar e o breadcrumb ficam sempre visíveis. Não adicione `overflow-y-auto` em wrappers dentro de páginas — vai criar scroll duplo. Páginas internas usam altura natural.

---

## 8. Qualidade de Código

- **TypeScript estrito:** `"strict": true`. Sem `any`, sem `// @ts-ignore` (use `// @ts-expect-error` com motivo).
- **ESLint passa limpo.** Warnings tratados como erros no CI.
- **Prettier formata.** `prettier-plugin-tailwindcss` ordena classes — não brigue com a ordem dele.
- **Nomes em inglês** no código. UI strings em português podem ficar inline por enquanto; quando o app crescer, extrair pra i18n.
- **Funções/componentes curtos.** Se passa de 1 tela, divide.
- **Sem comentários óbvios.** Comente o "porquê", não o "o quê".
- **Importação ordenada** (eslint-plugin-import quando adicionarmos).
- **Console limpo.** Build de prod sem `console.*` (exceto erros). Configure ESLint pra avisar.

### Convenções

- **Componentes**: `PascalCase.tsx`
- **Hooks**: `useCamelCase.ts`
- **Utils/helpers**: `camelCase.ts`
- **Tipos compartilhados**: `types.ts` ou inline
- **Pastas**: `kebab-case`

---

## 9. Testes

- **Unit:** Vitest + React Testing Library (a configurar quando entrar lógica não-trivial).
- **Component tests:** comportamento, não implementação. Teste o que o usuário vê e faz.
- **E2E:** Playwright para fluxos críticos (login, criação de recurso). Não E2E para CRUD trivial.
- **Mocks:** MSW (Mock Service Worker) para mockar a API em testes e em dev quando necessário. Não monte fetch mock à mão.
- **Cobertura é métrica fraca**; teste de **comportamento** é o que importa.

---

## 10. Build e Deploy

- **Build:** `npm run build` (tsc + vite build). Falha de tipo = falha de build.
- **Assets:** imagens otimizadas (preferir `.webp`/`.avif`). Lazy-load fora do above-the-fold.
- **Code splitting:** rotas em lazy. Bibliotecas pesadas (charts, editor) em chunks separados.
- **Source maps:** em prod, gerados mas **não** publicados; ou publicados só pro Sentry.
- **Hospedagem:** estática (Cloudflare Pages / Vercel / S3+CloudFront). Configure headers de segurança no host.
- **CI obrigatório:** typecheck, lint, build, audit. PR só merge se tudo verde.

---

## 11. Diretrizes para a IA (Claude / Copilot / etc.)

Quando trabalhar neste projeto, você **deve**:

1. **Perguntar antes de assumir.** Se a UI/UX é ambígua, pergunte.
2. **Não inventar pacotes, APIs ou hooks.** Verifique se existem antes de usar.
3. **Aplicar segurança da seção 4** sem exceção.
4. **Nunca commitar segredos**, nem em exemplo. Placeholders (`<YOUR_KEY_HERE>`).
5. **Sugerir testes** ao implementar lógica de UI/estado complexa.
6. **Justificar trade-offs** em decisões relevantes (escolha de lib, padrão de estado).
7. **Recusar atalhos perigosos** mesmo a pedido. Ex.: "salva o token no localStorage" → não. Use persistência do Firebase.
8. **Preferir o padrão do projeto** (shadcn + Tailwind + features/) à sua preferência pessoal.
9. **Não usar lib nova sem justificar.** Especialmente: state managers, form libs, animation libs. YAGNI.
10. **Componentes shadcn vêm do CLI.** Use `npx shadcn@latest add <component>`. Não copie e cole do site.
11. **Não gerar código "exemplo didático"** quando o pedido é código de produção.
12. **Não retornar entidades do backend cruas pra UI.** Tipar a borda — se mudar a API, muda em um lugar.

### O que NÃO fazer

- ❌ Salvar token de auth em `localStorage`/`sessionStorage`.
- ❌ Usar `dangerouslySetInnerHTML` com input do usuário.
- ❌ Fazer `fetch` direto fora do `apiClient`.
- ❌ Confiar em validação só do front pra liberar ação.
- ❌ Esconder botão e achar que é "autorização".
- ❌ Hardcode de URL do backend (use `VITE_API_BASE_URL`).
- ❌ Commitar `.env.local`.
- ❌ Adicionar Redux/Zustand/Recoil "porque é melhor".
- ❌ Editar componentes em `components/ui/` diretamente quando dá pra compor por fora.
- ❌ `console.log(token)` ou qualquer dado sensível.
- ❌ Usar `any` ou `@ts-ignore` sem justificativa.
- ❌ Importar imagem/asset gigante sem otimizar.
- ❌ Redirecionar pra URL vinda de query string sem validar.

---

## 12. Checklist antes de considerar uma feature "pronta"

- [ ] TypeScript estrito sem `any`, sem `@ts-ignore`.
- [ ] ESLint e Prettier passam limpo.
- [ ] Build (`npm run build`) passa.
- [ ] Acessibilidade verificada (labels, foco visível, navegação por teclado).
- [ ] Estados de loading, erro e empty tratados.
- [ ] Erros de API normalizados (sem `error.detail` cru na UI).
- [ ] Token não vai pra console, nem pra storage acessível.
- [ ] Sem segredos em `VITE_*`.
- [ ] Componente responsivo (mobile-first).
- [ ] Testes do comportamento crítico.
- [ ] Sem `console.log` órfão em código de prod.
- [ ] Imports absolutos via `@/`.
- [ ] Cabe na revisão (PR pequeno e coeso).
- [ ] Se for rota nova dentro de `AuthenticatedLayout`: `handle.breadcrumb` configurado.

---

**Quando este documento conflitar com uma instrução pontual do usuário, peça confirmação explícita antes de descumprir qualquer item da seção 4 (Segurança).**
