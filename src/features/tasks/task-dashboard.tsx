import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import {
  getDisplayTaskStatus,
  type DisplayTaskStatus,
  type StoredTaskStatus,
} from '@/features/tasks/task-status'

export type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW'

export type RawDashboardTask = {
  id: string
  title: string
  status: StoredTaskStatus
  priority: TaskPriority
  dueDate: Date
  project: {
    name: string
  }
  assignee: {
    id: string
    name: string | null
  }
}

export type DashboardTask = {
  id: string
  title: string
  projectName: string
  priority: TaskPriority
  dueDate: Date
  displayStatus: DisplayTaskStatus
}

export type DashboardSummary = {
  total: number
  inProgress: number
  inReview: number
  delayed: number
}

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
}

export function buildDashboardTasks({
  rawTasks,
  now = new Date(),
}: {
  rawTasks: RawDashboardTask[]
  now?: Date
}): DashboardTask[] {
  const threeDaysLater = new Date(now)
  threeDaysLater.setDate(threeDaysLater.getDate() + 3)

  return rawTasks
    .filter((task) => task.status !== 'DONE')
    .filter((task) => task.dueDate.getTime() <= threeDaysLater.getTime())
    .map((task) => ({
      id: task.id,
      title: task.title,
      projectName: task.project.name,
      priority: task.priority,
      dueDate: task.dueDate,
      displayStatus: getDisplayTaskStatus({
        status: task.status,
        dueDate: task.dueDate,
        now,
      }),
    }))
    .sort((left, right) => {
      const priorityDiff =
        PRIORITY_ORDER[left.priority] - PRIORITY_ORDER[right.priority]

      if (priorityDiff !== 0) return priorityDiff

      return left.dueDate.getTime() - right.dueDate.getTime()
    })
}

export function summarizeDashboardTasks(
  tasks: DashboardTask[]
): DashboardSummary {
  return tasks.reduce<DashboardSummary>(
    (summary, task) => {
      summary.total += 1
      if (task.displayStatus === 'IN_PROGRESS') summary.inProgress += 1
      if (task.displayStatus === 'IN_REVIEW') summary.inReview += 1
      if (task.displayStatus === 'DELAYED') summary.delayed += 1
      return summary
    },
    { total: 0, inProgress: 0, inReview: 0, delayed: 0 }
  )
}

function formatDueDate(date: Date) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'short',
    day: 'numeric',
  }).format(date)
}

function getPriorityLabel(priority: TaskPriority) {
  return {
    HIGH: '높음',
    MEDIUM: '보통',
    LOW: '낮음',
  }[priority]
}

function getDisplayStatusLabel(status: DisplayTaskStatus) {
  return {
    IN_PROGRESS: '진행중',
    IN_REVIEW: '검토중',
    DONE: '완료',
    DELAYED: '지연',
  }[status]
}

function badgeClassName(status: DisplayTaskStatus) {
  return cn(
    'inline-flex rounded-full px-2.5 py-1 text-xs font-medium',
    status === 'DELAYED' && 'bg-destructive/10 text-destructive',
    status === 'IN_REVIEW' && 'bg-secondary text-secondary-foreground',
    status === 'IN_PROGRESS' && 'bg-primary/10 text-primary',
    status === 'DONE' && 'bg-muted text-muted-foreground'
  )
}

function summaryCardClassName(tone: 'default' | 'warning') {
  return cn(
    'rounded-3xl border bg-card p-4 shadow-sm',
    tone === 'warning' && 'border-destructive/20 bg-destructive/5'
  )
}

export function TaskDashboard({
  userName,
  tasks,
  summary,
}: {
  userName: string
  tasks: DashboardTask[]
  summary: DashboardSummary
}) {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <header className="rounded-[2rem] border bg-card px-6 py-6 shadow-sm">
        <p className="text-sm font-medium text-muted-foreground">
          {userName}님의 실무 현황판
        </p>
        <div className="mt-2 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">
              마감 3일 이내 업무
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              미완료 업무만 우선순위 순으로 모아 보여줍니다.
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            총 {summary.total}건의 집중 대상 업무
          </p>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-4">
        <article className={summaryCardClassName('default')}>
          <p className="text-sm text-muted-foreground">전체</p>
          <p className="mt-3 text-2xl font-semibold">{summary.total}</p>
        </article>
        <article className={summaryCardClassName('default')}>
          <p className="text-sm text-muted-foreground">진행중</p>
          <p className="mt-3 text-2xl font-semibold">{summary.inProgress}</p>
        </article>
        <article className={summaryCardClassName('default')}>
          <p className="text-sm text-muted-foreground">검토중</p>
          <p className="mt-3 text-2xl font-semibold">{summary.inReview}</p>
        </article>
        <article className={summaryCardClassName('warning')}>
          <p className="text-sm text-muted-foreground">지연</p>
          <p className="mt-3 text-2xl font-semibold">{summary.delayed}</p>
        </article>
      </div>

      <section className="rounded-[2rem] border bg-card p-4 shadow-sm md:p-6">
        {tasks.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed px-6 py-14 text-center">
            <h2 className="text-lg font-semibold">마감 3일 이내 업무가 없습니다</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              지금은 급한 미완료 업무가 없어요. 여유 있게 다음 작업을 정리해보세요.
            </p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>업무</TableHead>
                <TableHead>프로젝트</TableHead>
                <TableHead>우선순위</TableHead>
                <TableHead>마감일</TableHead>
                <TableHead>상태</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task) => (
                <TableRow key={task.id}>
                  <TableCell className="font-medium">{task.title}</TableCell>
                  <TableCell>{task.projectName}</TableCell>
                  <TableCell>{getPriorityLabel(task.priority)}</TableCell>
                  <TableCell>{formatDueDate(task.dueDate)}</TableCell>
                  <TableCell>
                    <span className={badgeClassName(task.displayStatus)}>
                      {getDisplayStatusLabel(task.displayStatus)}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </section>
    </section>
  )
}
