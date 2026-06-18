import { defineConfig } from 'prisma/config'
import { config } from 'dotenv'

// Prisma CLI does not load .env.local automatically (unlike Next.js).
// Load it explicitly so DATABASE_URL is available for migrate/seed commands.
config({ path: '.env.local' })

export default defineConfig({
  migrations: {
    seed: 'npx tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DATABASE_URL ?? 'file:./dev.db',
  },
})
