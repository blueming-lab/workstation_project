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
  const db = prisma as unknown as {
    project: {
      upsert: (args: unknown) => Promise<{ id: string; name: string }>
    }
    task: {
      deleteMany: (args: unknown) => Promise<unknown>
      createMany: (args: unknown) => Promise<unknown>
    }
  }

  // Dev seed only — change before any real deployment
  const password = await bcrypt.hash('admin1234', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {
      name: 'Admin User',
      password,
      role: 'ADMIN',
    },
    create: {
      email: 'admin@example.com',
      name: 'Admin User',
      password,
      role: 'ADMIN',
    },
  })

  const memberPassword = await bcrypt.hash('member1234', 10)
  const member = await prisma.user.upsert({
    where: { email: 'member@example.com' },
    update: {
      name: 'Member User',
      password: memberPassword,
      role: 'MEMBER',
    },
    create: {
      email: 'member@example.com',
      name: 'Member User',
      password: memberPassword,
      role: 'MEMBER',
    },
  })

  const projects = await Promise.all(
    ['차세대 파이프라인', '정기 보고 체계', '운영 안정화'].map((name) =>
      db.project.upsert({
        where: { id: `seed-${name}` },
        update: { name },
        create: {
          id: `seed-${name}`,
          name,
        },
      })
    )
  )

  await db.task.deleteMany({
    where: {
      projectId: {
        in: projects.map((project) => project.id),
      },
    },
  })

  const now = new Date()
  const addDays = (days: number) => {
    const date = new Date(now)
    date.setDate(date.getDate() + days)
    return date
  }

  await db.task.createMany({
    data: [
      {
        title: '주간 업무 보고 초안 정리',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: addDays(1),
        projectId: projects[1].id,
        assigneeId: admin.id,
      },
      {
        title: '배포 이슈 검토',
        status: 'IN_REVIEW',
        priority: 'HIGH',
        dueDate: addDays(-1),
        projectId: projects[2].id,
        assigneeId: admin.id,
      },
      {
        title: '대시보드 문구 점검',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        dueDate: addDays(2),
        projectId: projects[0].id,
        assigneeId: admin.id,
      },
      {
        title: '완료된 참고 업무',
        status: 'DONE',
        priority: 'LOW',
        dueDate: addDays(1),
        projectId: projects[0].id,
        assigneeId: admin.id,
      },
      {
        title: '다음 주 준비 작업',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        dueDate: addDays(7),
        projectId: projects[2].id,
        assigneeId: member.id,
      },
    ],
  })

  console.log('Seeded users and sample projects/tasks')
  console.log('admin@example.com / admin1234')
  console.log('member@example.com / member1234')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
