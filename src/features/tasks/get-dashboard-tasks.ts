import { prisma } from '@/lib/db'
import {
  buildDashboardTasks,
  summarizeDashboardTasks,
} from '@/features/tasks/task-dashboard'

export async function getDashboardTasks({
  userId,
  now = new Date(),
}: {
  userId: string
  now?: Date
}) {
  if (!userId) {
    return {
      tasks: [],
      summary: summarizeDashboardTasks([]),
    }
  }

  const threeDaysLater = new Date(now)
  threeDaysLater.setDate(threeDaysLater.getDate() + 3)

  const rawTasks = await prisma.$queryRaw<
    Array<{
      id: string
      title: string
      status: 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'
      priority: 'HIGH' | 'MEDIUM' | 'LOW'
      dueDate: string | Date
      projectName: string
      assigneeId: string
      assigneeName: string | null
    }>
  >`
    SELECT
      task.id,
      task.title,
      task.status,
      task.priority,
      task.dueDate,
      project.name AS projectName,
      assignee.id AS assigneeId,
      assignee.name AS assigneeName
    FROM "Task" AS task
    INNER JOIN "Project" AS project ON project.id = task.projectId
    INNER JOIN "User" AS assignee ON assignee.id = task.assigneeId
    WHERE task.assigneeId = ${userId}
      AND task.status != 'DONE'
      AND task.dueDate <= ${threeDaysLater}
  `

  const tasks = buildDashboardTasks({
    now,
    rawTasks: rawTasks.map((task) => ({
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate instanceof Date ? task.dueDate : new Date(task.dueDate),
      project: {
        name: task.projectName,
      },
      assignee: {
        id: task.assigneeId,
        name: task.assigneeName,
      },
    })),
  })

  return {
    tasks,
    summary: summarizeDashboardTasks(tasks),
  }
}
