import { auth } from '@/lib/auth'
import { getDashboardTasks } from '@/features/tasks/get-dashboard-tasks'
import { TaskDashboard } from '@/features/tasks/task-dashboard'

export default async function DashboardPage() {
  const session = await auth()
  const userId = session?.user?.id ?? ''
  const userName = session?.user?.name ?? session?.user?.email ?? '사용자'
  const { tasks, summary } = await getDashboardTasks({ userId })

  return (
    <main className="min-h-full bg-gradient-to-b from-muted/40 via-background to-background px-6 py-8 md:px-10">
      <TaskDashboard userName={userName} tasks={tasks} summary={summary} />
    </main>
  )
}
