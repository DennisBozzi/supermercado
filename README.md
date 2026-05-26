# Frontend — Bozzis

Template base para o frontend que consome a API `apiBozzis` (.NET 10). Toda regra de negócio, autorização e validação **definitiva** vive no backend.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Build | Vite 7 |
| Linguagem | TypeScript 5.9 (strict) |
| UI | React 19 |
| Estilo | Tailwind CSS 4 + `@tailwindcss/vite` |
| Componentes | shadcn/ui (style `radix-nova`, baseColor `neutral`) sobre `radix-ui` |
| Ícones | `lucide-react` |
| Fontes | `@fontsource-variable/inter` |
| Roteamento | React Router v7 (data router) |
| Estado de servidor | TanStack Query v5 |
| Estado de UI | `useState` / `useReducer` / Context |
| HTTP | `fetch` nativo encapsulado em `src/lib/api/client.ts` |
| Auth | Firebase Web SDK (apenas ID Token); sessão real estabelecida pelo backend |
| Lint / Format | ESLint 9 (flat) + Prettier 3 + `prettier-plugin-tailwindcss` |
| Deploy | Estático (Cloudflare Pages / Vercel / S3+CF). Imagem Docker disponível com Nginx. |

> Forms (React Hook Form + Zod) entram **quando** existir o primeiro formulário real. Não adicionar antes.

---

## Configuração de ambiente

### Onde colocar o `.env`

Arquivo: **`.env.local`** na raiz do projeto (mesmo nível do `package.json`).

> O `.env.local` é gitignored. **Nunca** commite. Para compartilhar o shape, mantenha um `.env.example` ao lado.

### Variáveis (todas com prefixo `VITE_`)

Tudo que tem `VITE_` vai pro bundle e é **público** — qualquer um inspeciona. Só coloque aqui o que pode ser público (Firebase Web API Key é identificador, não segredo).

```env
# URL base da API (apiBozzis)
VITE_API_BASE_URL=https://api.seu-dominio.com

# Firebase (Console -> Project settings -> General -> Your apps -> Web)
VITE_FIREBASE_PROJECT_ID=<your-project-id>
VITE_FIREBASE_STORAGE_BUCKET=<your-project-id>.appspot.com
VITE_FIREBASE_AUTH_DOMAIN=<your-project-id>.firebaseapp.com
VITE_FIREBASE_API_KEY=<YOUR_FIREBASE_WEB_API_KEY>
VITE_FIREBASE_APP_ID=<YOUR_FIREBASE_APP_ID>

# Magic Link (Email Link sign-in)
# URL absoluta pra onde o usuário volta após clicar no link do e-mail.
# Em dev: http://localhost:5173/auth/magic-link/callback
VITE_AUTH_MAGIC_LINK_CONTINUE_URL=http://localhost:5173/auth/magic-link/callback
```

### Onde obter cada valor

- **`VITE_API_BASE_URL`** — URL pública da API `apiBozzis`. Em dev local, geralmente `http://localhost:8080`.
- **`VITE_FIREBASE_*`** — Firebase Console → **Project Settings** → aba **General** → seção **Your apps** → clique no app Web → bloco **SDK setup and configuration → Config**. Copie cada campo do objeto `firebaseConfig`.
- **`VITE_AUTH_MAGIC_LINK_CONTINUE_URL`** — domínio do front + path `/auth/magic-link/callback`. Esse domínio precisa estar autorizado em **Firebase Console → Authentication → Settings → Authorized domains**.

### Proibido em `VITE_*`

Service account JSON, client secret de OAuth, qualquer connection string de banco, qualquer chave privada. Esses moram no backend.

---

## Scripts

```bash
npm install           # instala dependências
npm run dev           # Vite dev server (http://localhost:5173)
npm run typecheck     # tsc --noEmit
npm run lint          # ESLint
npm run format        # Prettier
npm run build         # tsc -b && vite build
npm run preview       # serve o build localmente
```

---

## Estrutura

```
src/
 ├── app/                # entry-points (App.tsx, providers, router)
 ├── pages/              # screens roteadas (1 pasta por rota)
 ├── features/           # módulos por domínio (auth, users, ...)
 │   └── <feature>/
 │       ├── components/
 │       ├── hooks/
 │       ├── api/        # chamadas tipadas ao backend
 │       └── types.ts
 ├── components/
 │   ├── ui/             # shadcn (gerado via CLI — não editar à mão)
 │   └── shared/         # nossos componentes reutilizáveis
 ├── lib/
 │   ├── api/            # cliente HTTP, interceptors, tipos compartilhados
 │   ├── firebase/       # init do SDK + helpers (idToken, signOut)
 │   ├── auth/           # store de sessão, hooks de auth
 │   ├── query/          # QueryClient + provider + cache bridge
 │   └── utils.ts
 ├── hooks/
 ├── assets/
 └── index.css           # Tailwind layer base
```

---

## O que ler antes de codar

- **`CLAUDE.md`** na raiz — diretrizes não-negociáveis (segurança, padrões, TanStack Query, routing, breadcrumb).
- Componentes shadcn vêm do CLI: `npx shadcn@latest add <component>`. Não copie do site.

---

## Docker

```bash
docker build -t bozzis-front .
docker run -p 8080:80 \
  -e VITE_API_BASE_URL=... \
  bozzis-front
```

Build é multi-stage (Node 20 build → Nginx alpine). `nginx.conf` na raiz controla o serving.
