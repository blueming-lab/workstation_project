# Workstation Project Skeleton — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js 15 skeleton app with auth, Prisma/SQLite, shadcn/ui, and Vitest ready for domain features to be dropped into `src/features/<domain>/`.

**Architecture:** `create-next-app` scaffolds the base; shadcn/ui init adds the component foundation; Auth.js v5 wires JWT auth against a Prisma-backed User model; shared UI wrappers (DataTable, AppFormField) demonstrate usage patterns for domain features.

**Tech Stack:** Next.js 15, React 19, Prisma 5 + SQLite, Auth.js v5 (next-auth@beta), shadcn/ui, Tailwind CSS, react-hook-form, zod, TanStack Table v8, Vitest, bcryptjs, tsx

## Global Constraints

- Node ≥ 18
- Package manager: npm (not yarn or pnpm)
- TypeScript strict mode
- Import alias: `@/*` → `./src/*`
- `src/components/ui/` — shadcn/ui generated files only (do not hand-edit)
- `src/components/shared/` — domain-agnostic UI wrappers only
- `src/features/<domain>/` — all domain logic (never in `src/app/`)
- `src/lib/` — external service clients only (db.ts, auth.ts)
- `src/app/` — routing and page components only

---

### Task 1: Project Scaffold

**Files:**
- Create: entire project via `create-next-app` + manual dep install
- Modify: `package.json` (test scripts + prisma seed config)

**Interfaces:**
- Produces: bare Next.js 15 TypeScript app with Tailwind + ESLint flat config (`eslint.config.mjs`); all runtime and dev deps installed; `src/features/.gitkeep` placeholder

- [ ] **Step 1: Bootstrap Next.js app**

Run inside `D:\HHLEE\차세대개발파이프라인\workstation_project`:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --yes
```

Expected: scaffolded Next.js 15 project. If it warns about an existing non-empty directory, confirm to proceed.

- [ ] **Step 2: Install runtime dependencies**

```bash
npm install next-auth@beta @prisma/client bcryptjs react-hook-form @hookform/resolvers zod @tanstack/react-table
```

- [ ] **Step 3: Install dev dependencies**

```bash
npm install -D prisma @types/bcryptjs vitest @vitest/coverage-v8 jsdom tsx
```

- [ ] **Step 4: Add test scripts and prisma seed config to package.json**

Open `package.json`. Add to the `"scripts"` object:
```json
"test": "vitest run",
"test:watch": "vitest",
"test:coverage": "vitest run --coverage"
```

Add a `"prisma"` key at the root level of `package.json` (alongside `"scripts"`):
```json
"prisma": {
  "seed": "npx tsx prisma/seed.ts"
}
```

- [ ] **Step 5: Create features placeholder**

```bash
mkdir src/features
echo. > src/features/.gitkeep
```

- [ ] **Step 6: Verify dev server starts**

```bash
npm run dev
```

Expected: `- ready started server on 0.0.0.0:3000`. Stop with Ctrl+C.

---

### Task 2: shadcn/ui Initialization

**Files:**
- Create: `components.json`, `src/lib/utils.ts`, `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/label.tsx`, `src/components/ui/form.tsx`, `src/components/ui/table.tsx`
- Modify: `src/app/globals.css`, `tailwind.config.ts`

**Interfaces:**
- Consumes: Task 1 (Next.js scaffold with Tailwind)
- Produces: `cn(...inputs: ClassValue[]): string` from `@/lib/utils`; shadcn `Button`, `Input`, `Label`, `Form`/`FormField`/`FormItem`/`FormLabel`/`FormControl`/`FormMessage`, `Table`/`TableHeader`/`TableBody`/`TableRow`/`TableHead`/`TableCell` at `@/components/ui/*`

- [ ] **Step 1: Initialize shadcn/ui**

```bash
npx shadcn@latest init -d
```

The `-d` flag uses defaults (style: Default, base color: Slate, CSS variables: yes). If it asks whether to overwrite existing files, confirm yes.

- [ ] **Step 2: Add base components**

```bash
npx shadcn@latest add button input label form table
```

Expected: 5 files created under `src/components/ui/`.

- [ ] **Step 3: Confirm cn helper exists**

Check `src/lib/utils.ts` was created by shadcn. It should contain:
```typescript
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

If `clsx` or `tailwind-merge` are missing from node_modules:
```bash
npm install clsx tailwind-merge
```

---

### Task 3: Prisma + SQLite

**Files:**
- Create: `prisma/schema.prisma`, `prisma/seed.ts`, `src/lib/db.ts`, `.env.local`

**Interfaces:**
- Consumes: Task 1 (`prisma` dev dep installed)
- Produces:
  - `prisma: PrismaClient` singleton from `@/lib/db`
  - `User` model: `id String @id @default(cuid())`, `email String @unique`, `name String?`, `password String?`, `role Role @default(MEMBER)`, `createdAt DateTime`, `updatedAt DateTime`
  - `Role` enum: `MEMBER | MANAGER | ADMIN`
  - Seed user: `admin@example.com` / `admin1234` with role `ADMIN`

- [ ] **Step 1: Create Prisma schema**

Create `prisma/schema.prisma`:
```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  password  String?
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

- [ ] **Step 2: Create .env.local**

Create `.env.local` in the project root:
```
DATABASE_URL="file:./dev.db"
AUTH_SECRET="dev-secret-replace-in-production"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

Note: `AUTH_SECRET` in production must be `openssl rand -base64 32`. This value is for local dev only.

- [ ] **Step 3: Create Prisma singleton**

Create `src/lib/db.ts`:
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

- [ ] **Step 4: Create seed script**

Create `prisma/seed.ts`:
```typescript
import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin1234', 10)
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password,
      role: 'ADMIN',
    },
  })
  console.log('Seeded: admin@example.com / admin1234')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

- [ ] **Step 5: Run migration**

```bash
npx prisma migrate dev --name init
```

Expected output contains: `Your database is now in sync with your schema.`

- [ ] **Step 6: Run seed**

```bash
npx prisma db seed
```

Expected: `Seeded: admin@example.com / admin1234`

- [ ] **Step 7: Validate schema**

```bash
npx prisma validate
```

Expected: `The schema at prisma/schema.prisma is valid 🚀`

---

### Task 4: Auth.js v5

**Files:**
- Create: `src/lib/auth.ts`, `src/app/api/auth/[...nextauth]/route.ts`, `src/types/next-auth.d.ts`
- Modify: `src/app/layout.tsx`

**Interfaces:**
- Consumes: `prisma` from `@/lib/db`; `User.email`, `User.password`, `User.role` fields
- Produces:
  - `auth(): Promise<Session | null>` — call in Server Components and API routes
  - `signIn(provider, options)` — call from Client Components via `next-auth/react`
  - `signOut()` — call from Client Components via `next-auth/react`
  - `handlers: { GET, POST }` — Next.js route handlers
  - `session.user.role: string` — augmented via `src/types/next-auth.d.ts`

- [ ] **Step 1: Create auth config**

Create `src/lib/auth.ts`:
```typescript
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { prisma } from '@/lib/db'
import bcrypt from 'bcryptjs'
import { z } from 'zod'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: 'jwt' },
  pages: {
    signIn: '/sign-in',
  },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials)
        if (!parsed.success) return null

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          select: { id: true, email: true, name: true, role: true, password: true },
        })
        if (!user?.password) return null

        const valid = await bcrypt.compare(parsed.data.password, user.password)
        if (!valid) return null

        return { id: user.id, email: user.email, name: user.name, role: user.role }
      },
    }),
    // GitHub OAuth — uncomment after setting GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET in .env.local
    // GitHub({ clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) token.role = (user as { role: string }).role
      return token
    },
    session({ session, token }) {
      if (session.user) session.user.role = token.role as string
      return session
    },
  },
})
```

- [ ] **Step 2: Create API route**

Create `src/app/api/auth/[...nextauth]/route.ts`:
```typescript
import { handlers } from '@/lib/auth'

export const { GET, POST } = handlers
```

- [ ] **Step 3: Add session type augmentation**

Create `src/types/next-auth.d.ts`:
```typescript
import { DefaultSession } from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      role: string
    } & DefaultSession['user']
  }
}
```

- [ ] **Step 4: Wrap root layout with SessionProvider**

Replace `src/app/layout.tsx` entirely:
```tsx
import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'
import './globals.css'
import { SessionProvider } from 'next-auth/react'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Workstation',
  description: 'Internal work management tool',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

---

### Task 5: Sign-in / Sign-up Pages

**Files:**
- Create: `src/app/(auth)/sign-in/page.tsx`, `src/app/(auth)/sign-up/page.tsx`

**Interfaces:**
- Consumes: `signIn` from `next-auth/react`; `Button` from `@/components/ui/button`; `Input` from `@/components/ui/input`; `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` from `@/components/ui/form`
- Produces: sign-in page at `/sign-in`; sign-up page at `/sign-up` (sign-up POSTs to `/api/auth/register` created in Task 6)

- [ ] **Step 1: Create sign-in page**

Create `src/app/(auth)/sign-in/page.tsx`:
```tsx
'use client'
import { signIn } from 'next-auth/react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'Password is required'),
})
type FormValues = z.infer<typeof schema>

export default function SignInPage() {
  const router = useRouter()
  const form = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    const result = await signIn('credentials', { ...values, redirect: false })
    if (result?.ok) {
      router.push('/dashboard')
    } else {
      form.setError('root', { message: 'Invalid email or password' })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.formState.errors.root && (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              Sign in
            </Button>
          </form>
        </Form>
        <p className="text-center text-sm text-muted-foreground">
          No account?{' '}
          <a href="/sign-up" className="underline">
            Create one
          </a>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create sign-up page**

Create `src/app/(auth)/sign-up/page.tsx`:
```tsx
'use client'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email(),
  password: z.string().min(6, 'At least 6 characters'),
})
type FormValues = z.infer<typeof schema>

export default function SignUpPage() {
  const router = useRouter()
  const form = useForm<FormValues>({ resolver: zodResolver(schema) })

  async function onSubmit(values: FormValues) {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(values),
    })
    if (res.ok) {
      router.push('/sign-in')
    } else {
      const data = await res.json()
      form.setError('root', { message: data.error ?? 'Registration failed' })
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="w-full max-w-sm space-y-6">
        <h1 className="text-2xl font-bold">Create account</h1>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Your name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="you@example.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input type="password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.formState.errors.root && (
              <p className="text-sm text-destructive">
                {form.formState.errors.root.message}
              </p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={form.formState.isSubmitting}
            >
              Create account
            </Button>
          </form>
        </Form>
        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <a href="/sign-in" className="underline">
            Sign in
          </a>
        </p>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no new errors.

---

### Task 6: Register API + Protected Layout + Dashboard

**Files:**
- Create: `src/app/api/auth/register/route.ts`, `src/app/(protected)/layout.tsx`, `src/app/(protected)/dashboard/page.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `prisma` from `@/lib/db`; `auth` from `@/lib/auth`
- Produces:
  - `POST /api/auth/register` — body `{ name, email, password }` → 201 `{ ok: true }` or 400/409 `{ error: string }`
  - `GET /dashboard` — session-guarded; redirects to `/sign-in` if no session
  - `GET /` — redirects to `/dashboard`

- [ ] **Step 1: Create register API route**

Create `src/app/api/auth/register/route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/db'

const schema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(6),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const existing = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  })
  if (existing) {
    return NextResponse.json({ error: 'Email already in use' }, { status: 409 })
  }

  const password = await bcrypt.hash(parsed.data.password, 10)
  await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      password,
    },
  })

  return NextResponse.json({ ok: true }, { status: 201 })
}
```

- [ ] **Step 2: Create protected layout**

Create `src/app/(protected)/layout.tsx`:
```tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()
  if (!session) redirect('/sign-in')
  return <>{children}</>
}
```

- [ ] **Step 3: Create dashboard page**

Create `src/app/(protected)/dashboard/page.tsx`:
```tsx
import { auth } from '@/lib/auth'

export default async function DashboardPage() {
  const session = await auth()
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <p className="mt-2 text-muted-foreground">
        Welcome, {session?.user?.name ?? session?.user?.email}
      </p>
    </main>
  )
}
```

- [ ] **Step 4: Root redirect**

Replace `src/app/page.tsx` entirely:
```tsx
import { redirect } from 'next/navigation'

export default function Home() {
  redirect('/dashboard')
}
```

- [ ] **Step 5: Smoke-test the full auth flow**

```bash
npm run dev
```

Open `http://localhost:3000` and verify:
1. Redirects → `/dashboard` → `/sign-in` (no session)
2. Sign in with `admin@example.com` / `admin1234`
3. Redirects → `/dashboard` showing "Welcome, Admin User"

Stop with Ctrl+C after confirming.

---

### Task 7: Shared Components

**Files:**
- Create: `src/components/shared/data-table.tsx`, `src/components/shared/form-field.tsx`

**Interfaces:**
- Consumes: `ColumnDef`, `flexRender`, `getCoreRowModel`, `useReactTable` from `@tanstack/react-table`; `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell` from `@/components/ui/table`; `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` from `@/components/ui/form`; `Input` from `@/components/ui/input`
- Produces:
  - `DataTable<TData, TValue>` — props: `{ columns: ColumnDef<TData, TValue>[], data: TData[] }`
  - `AppFormField<T extends FieldValues>` — props: `{ control: Control<T>, name: FieldPath<T>, label: string, type?: string, placeholder?: string }`

- [ ] **Step 1: Create DataTable wrapper**

Create `src/components/shared/data-table.tsx`:
```tsx
'use client'
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
}

export function DataTable<TData, TValue>({
  columns,
  data,
}: DataTableProps<TData, TValue>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  })

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext()
                      )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                No results.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
```

- [ ] **Step 2: Create AppFormField wrapper**

Create `src/components/shared/form-field.tsx`:
```tsx
'use client'
import { Control, FieldPath, FieldValues } from 'react-hook-form'
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'

interface AppFormFieldProps<T extends FieldValues> {
  control: Control<T>
  name: FieldPath<T>
  label: string
  type?: string
  placeholder?: string
}

export function AppFormField<T extends FieldValues>({
  control,
  name,
  label,
  type = 'text',
  placeholder,
}: AppFormFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <Input type={type} placeholder={placeholder} {...field} />
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

---

### Task 8: Vitest + Tooling + Docs

**Files:**
- Create: `vitest.config.ts`, `src/lib/utils.test.ts`, `.env.local.example`, `CLAUDE.md`

**Interfaces:**
- Consumes: `cn` from `@/lib/utils` (created by shadcn in Task 2)
- Produces: passing test suite (3 tests) confirming `cn()` works; developer setup docs

- [ ] **Step 1: Write the failing test**

Create `src/lib/utils.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { cn } from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('deduplicates conflicting Tailwind classes (last wins)', () => {
    expect(cn('p-4', 'p-2')).toBe('p-2')
  })

  it('ignores falsy values', () => {
    expect(cn('foo', false && 'bar', undefined)).toBe('foo')
  })
})
```

- [ ] **Step 2: Run test to verify it fails (no config yet)**

```bash
npm test
```

Expected: error like `Cannot find module 'vitest/config'` or `@` alias not resolved — confirms config is needed.

- [ ] **Step 3: Create Vitest config**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import path from 'path'

export default defineConfig({
  test: {
    environment: 'jsdom',
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 4: Run tests and verify they pass**

```bash
npm test
```

Expected:
```
✓ src/lib/utils.test.ts (3)
  ✓ cn > merges class names
  ✓ cn > deduplicates conflicting Tailwind classes (last wins)
  ✓ cn > ignores falsy values

Test Files  1 passed (1)
Tests       3 passed (3)
```

- [ ] **Step 5: Create .env.local.example**

Create `.env.local.example`:
```
# Database
DATABASE_URL="file:./dev.db"

# Auth.js — generate with: openssl rand -base64 32
AUTH_SECRET="generate-with-openssl-rand-base64-32"

# OAuth (optional — leave blank to disable)
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
```

- [ ] **Step 6: Create project CLAUDE.md**

Create `CLAUDE.md` in the project root:
```markdown
# Workstation Project

Next.js 15 skeleton for an internal work management tool.

## Stack

- Next.js 15 + React 19
- Prisma 5 + SQLite (`prisma/schema.prisma`)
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

## Tests

```bash
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # coverage report
```
```

- [ ] **Step 7: Final end-to-end verification**

```bash
npm test
npx tsc --noEmit
npm run build
```

Expected: all three commands complete without errors.
