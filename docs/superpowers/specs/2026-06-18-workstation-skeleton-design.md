# Workstation Project — Skeleton Design

**Date:** 2026-06-18  
**Status:** Approved  
**Scope:** Reusable scaffold only — no domain models (Task/Comment)

---

## 1. Overview

Next.js 15 (App Router, TypeScript) skeleton for an internal work management tool.
Provides auth, DB, UI, and tooling foundations so domain features can be dropped into
`src/features/<domain>/` without restructuring.

**Stack:**
- Next.js 15 + React 19
- Prisma 5 + SQLite
- Auth.js v5 (beta)
- shadcn/ui + Tailwind CSS
- ESLint (flat config) + Vitest
- npm

---

## 2. Directory Structure

```
workstation_project/
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── sign-in/page.tsx
│   │   │   └── sign-up/page.tsx
│   │   ├── (protected)/
│   │   │   ├── layout.tsx          # session guard → redirect
│   │   │   └── dashboard/page.tsx
│   │   ├── api/auth/[...nextauth]/route.ts
│   │   ├── layout.tsx              # root layout (SessionProvider)
│   │   └── page.tsx                # "/" → /dashboard redirect
│   ├── components/
│   │   ├── ui/                     # shadcn/ui generated files
│   │   └── shared/
│   │       ├── data-table.tsx      # TanStack Table wrapper
│   │       └── form-field.tsx      # react-hook-form + zod wrapper
│   ├── features/                   # domain slot (empty)
│   │   └── .gitkeep
│   ├── lib/
│   │   ├── auth.ts                 # Auth.js config — single source of truth
│   │   ├── db.ts                   # Prisma singleton
│   │   └── utils.ts                # cn() and shared helpers
│   └── types/
│       └── next-auth.d.ts          # session type augmentation
├── .env.local.example
├── CLAUDE.md
├── eslint.config.mjs
└── vitest.config.ts
```

**Rules enforced by structure:**
- Domain logic lives only in `src/features/<domain>/`; `app/` is routing only.
- External service clients (db, auth) live only in `src/lib/`.
- `src/components/shared/` holds domain-agnostic UI components.

---

## 3. Authentication (Auth.js v5)

**Strategy:** JWT (no DB sessions — simplest for SQLite; swap to DB sessions later if needed)

**Providers:**
- **Credentials** — email + bcryptjs-hashed password, user record in Prisma `User` table.
- **GitHub OAuth** — provider wired in `src/lib/auth.ts`, commented out until
  `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` are set in `.env.local`.

**Flow:**
```
sign-in form
  → signIn("credentials", { email, password })
  → auth.ts: DB lookup + bcrypt.compare
  → JWT issued
  → (protected)/layout.tsx calls auth() → redirect to /sign-in if no session
```

`auth()` is importable from `src/lib/auth.ts` in Server Components, middleware, and
API routes — no other auth import path should be used.

---

## 4. Data Layer (Prisma + SQLite)

**Models (skeleton only):**

```prisma
model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String?          // null for future OAuth-only users
  role      Role     @default(MEMBER)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}

enum Role {
  MEMBER
  MANAGER
  ADMIN
}
```

`Role` values match the domain convention in the existing codebase (`member` / `manager` / `admin`).

`prisma/seed.ts` creates one admin user for local development.

`src/lib/db.ts` uses the standard Next.js HMR-safe Prisma singleton pattern.

---

## 5. UI Components (shadcn/ui)

**Installed base components:** `button`, `input`, `label`, `form`, `table`

**App wrappers in `src/components/shared/`:**

| File | Purpose |
|---|---|
| `data-table.tsx` | TanStack Table + shadcn `table` — column-definition API, sorting, pagination slot |
| `form-field.tsx` | shadcn `Form` + `FormField` + `FormMessage` — zod schema passed as prop |

These wrappers demonstrate the intended usage pattern for domain features that add columns/fields.

---

## 6. Tooling

**ESLint:** `eslint.config.mjs` (flat config), `@typescript-eslint/recommended`, Next.js plugin.

**Vitest:**
- Config: `vitest.config.ts` — jsdom, path aliases matching `tsconfig.json`
- Example test: `src/lib/utils.test.ts` (verifies `cn()` — confirms toolchain works)
- Scripts: `test`, `test:watch`, `test:coverage`

---

## 7. Environment Variables

Documented in `.env.local.example`:

```env
# Database
DATABASE_URL="file:./dev.db"

# Auth.js
AUTH_SECRET="generate-with-openssl-rand-base64-32"

# OAuth (optional — leave blank to disable)
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

---

## 8. CLAUDE.md Contents

- Project overview and stack versions
- Directory rules (features / lib / components/shared boundaries)
- Local setup commands (`npm install`, `npx prisma migrate dev`, `npm run dev`)
- Environment variable reference
- Test commands

---

## 9. Out of Scope

- Domain models (Task, Comment, etc.) — added later via `src/features/<domain>/`
- CI/CD pipeline
- Docker / deployment configuration
- Email verification, password reset flows
- Role-based access control middleware (placeholder role exists in DB only)
