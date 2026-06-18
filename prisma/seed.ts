import { PrismaClient } from '@prisma/client'
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3'
import bcrypt from 'bcryptjs'
import path from 'path'

const dbUrl = process.env.DATABASE_URL ?? 'file:./dev.db'
const dbPath = dbUrl.replace(/^file:/, '')
const resolvedPath = path.isAbsolute(dbPath)
  ? dbPath
  : path.resolve(process.cwd(), dbPath)

const adapter = new PrismaBetterSqlite3({ url: resolvedPath })
const prisma = new PrismaClient({ adapter })

async function main() {
  // Dev seed only — change before any real deployment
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
