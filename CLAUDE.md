# Workstation Project

Next.js 16 skeleton for an internal work management tool.

## Stack

- Next.js 16 + React 19
- Prisma 7 + SQLite with BetterSQLite3 adapter (`prisma/schema.prisma`)
- Auth.js v5 / next-auth@beta — JWT sessions, Credentials provider
- shadcn/ui + Tailwind CSS
- react-hook-form + zod (forms)
- TanStack Table v8 (data tables)
- Vitest + jsdom (tests)

## Local Setup

```bash
npm install
cp .env.local.example .env.local   # then set AUTH_SECRET
npx prisma migrate dev
npx prisma db seed                  # creates admin@example.com / admin1234
npm run dev
```

## Environment Variables

See `.env.local.example`. `AUTH_SECRET` is required — generate with `openssl rand -base64 32`.

## Directory Rules

| Path | Rule |
|---|---|
| `src/features/<domain>/` | Domain logic only |
| `src/app/` | Routing and page components only |
| `src/lib/` | External service clients (db.ts, auth.ts) only |
| `src/components/shared/` | Domain-agnostic UI wrappers |
| `src/components/ui/` | shadcn/ui generated files (do not hand-edit) |

## Auth

- `auth()` — call in Server Components and API routes (import from `@/lib/auth`)
- `useSession()` / `signIn()` / `signOut()` — Client Components only (import from `next-auth/react`)
- Protected pages: place under `src/app/(protected)/` — the layout calls `auth()` and redirects to `/sign-in` if no session

**Self-registration:** `POST /api/auth/register` is open — anyone who can reach the server can create a MEMBER account. This is intentional for the skeleton. Gate or remove registration before deploying to a shared environment.

## Tests

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # coverage report
```
