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

function getDisplayStatusMeta(status: DisplayTaskStatus) {
  return {
    IN_PROGRESS: {
      label: '진행중',
      className: 'border border-white/10 bg-white/5 text-white',
    },
    IN_REVIEW: {
      label: '검토중',
      className: 'border border-white/10 bg-[#303030] text-white',
    },
    DONE: {
      label: '완료',
      className: 'border border-white/10 bg-white/5 text-[#969696]',
    },
    DELAYED: {
      label: '지연',
      className: 'border border-[#da291c]/40 bg-[#da291c] text-white',
    },
  }[status]
}

function badgeClassName(status: DisplayTaskStatus) {
  return cn(
    'inline-flex items-center px-3 py-1 text-[11px] font-semibold uppercase tracking-[1.1px]',
    getDisplayStatusMeta(status).className
  )
}

function summaryCardClassName(tone: 'default' | 'warning' | 'accent') {
  return cn(
    'border p-6',
    tone === 'default' && 'border-white/10 bg-[#303030]',
    tone === 'warning' && 'border-[#da291c]/30 bg-[#2a1513]',
    tone === 'accent' && 'border-[#da291c]/40 bg-[#da291c] text-white'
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
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 pb-16 pt-6 md:px-8 md:pb-24">
      <header className="overflow-hidden border border-white/10 bg-[#181818]">
        <div className="relative min-h-[340px] overflow-hidden px-6 py-8 md:min-h-[520px] md:px-10 md:py-12">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(218,41,28,0.25),transparent_18%),linear-gradient(180deg,rgba(24,24,24,0.24),rgba(24,24,24,0.82)),linear-gradient(120deg,#252525_0%,#181818_36%,#202020_100%)]" />
          <div className="absolute inset-y-0 right-0 hidden w-[44%] bg-[linear-gradient(180deg,rgba(60,60,60,0.35),rgba(3,3,3,0.9)_64%)] md:block" />
          <div className="absolute bottom-0 right-0 hidden h-[72%] w-[44%] border-l border-white/10 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.08),transparent_52%)] md:block" />

          <div className="relative flex h-full flex-col justify-between gap-16">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  Practitioners Dashboard
                </p>
                <p className="mt-4 text-sm text-[#969696]">
                  {userName}님의 프로젝트별 업무 브리프
                </p>
              </div>
              <div className="hidden border border-white/10 px-4 py-3 text-right md:block">
                <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  Focus Window
                </p>
                <p className="mt-2 text-sm text-white">Due within 3 days</p>
              </div>
            </div>

            <div className="relative max-w-4xl">
              <p className="mb-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                Priority-first editorial view
              </p>
              <h1 className="max-w-4xl text-[32px] font-medium leading-[1.02] tracking-[-0.64px] text-white md:text-[56px] md:tracking-[-1.12px]">
                마감이 가까운 프로젝트 업무를 가장 먼저 보이게 정리한 실무 중심 현황판
              </h1>
              <p className="mt-6 max-w-2xl text-sm leading-6 text-[#969696] md:text-[14px]">
                미완료 업무만 남기고, 우선순위와 마감 순서에 따라 다음 행동이 필요한 일을
                바로 읽히게 구성했습니다.
              </p>
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-3 md:grid-cols-4">
        <article className={summaryCardClassName('accent')}>
          <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-white/72">
            전체
          </p>
          <p className="mt-6 text-[36px] font-medium leading-none tracking-[-0.36px]">
            {summary.total}
          </p>
        </article>
        <article className={summaryCardClassName('default')}>
          <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
            진행중
          </p>
          <p className="mt-6 text-[36px] font-medium leading-none tracking-[-0.36px] text-white">
            {summary.inProgress}
          </p>
        </article>
        <article className={summaryCardClassName('default')}>
          <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
            검토중
          </p>
          <p className="mt-6 text-[36px] font-medium leading-none tracking-[-0.36px] text-white">
            {summary.inReview}
          </p>
        </article>
        <article className={summaryCardClassName('warning')}>
          <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
            지연
          </p>
          <p className="mt-6 text-[36px] font-medium leading-none tracking-[-0.36px] text-white">
            {summary.delayed}
          </p>
        </article>
      </div>

      <section className="border border-white/10 bg-[#181818]">
        <div className="flex flex-col gap-3 border-b border-white/10 px-6 py-6 md:flex-row md:items-end md:justify-between md:px-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
              Due soon board
            </p>
            <h2 className="mt-4 text-[26px] font-medium leading-[1.1] tracking-[0.195px] text-white">
              마감 3일 이내 업무
            </h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-[#969696]">
            프로젝트명, 우선순위, 마감일, 상태를 한 줄 안에서 읽히게 배치했습니다.
          </p>
        </div>
        {tasks.length === 0 ? (
          <div className="px-6 py-16 text-center md:px-8 md:py-24">
            <h2 className="text-[26px] font-medium leading-[1.1] tracking-[0.195px] text-white">
              마감 3일 이내 업무가 없습니다
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-[#969696]">
              지금은 급한 미완료 업무가 없어요. 여유 있게 다음 작업을 정리해보세요.
            </p>
          </div>
        ) : (
          <Table className="min-w-full">
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-transparent">
                <TableHead className="h-auto px-6 py-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696] md:px-8">
                  업무
                </TableHead>
                <TableHead className="h-auto px-6 py-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  프로젝트
                </TableHead>
                <TableHead className="h-auto px-6 py-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  우선순위
                </TableHead>
                <TableHead className="h-auto px-6 py-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  마감일
                </TableHead>
                <TableHead className="h-auto px-6 py-4 text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696]">
                  상태
                </TableHead>
                <TableHead className="h-auto px-6 py-4 text-right text-[11px] font-semibold uppercase tracking-[1.1px] text-[#969696] md:px-8">
                  Rank
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tasks.map((task, index) => {
                const statusMeta = getDisplayStatusMeta(task.displayStatus)

                return (
                  <TableRow
                    key={task.id}
                    className="border-white/10 hover:bg-white/[0.03]"
                  >
                    <TableCell className="px-6 py-5 md:px-8">
                      <div className="space-y-2">
                        <p className="text-[16px] font-medium leading-6 tracking-[0.08px] text-white">
                          {task.title}
                        </p>
                        <p className="text-[12px] leading-5 text-[#666666]">
                          {statusMeta.label} 상태로 추적 중
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="px-6 py-5 text-[14px] text-[#969696]">
                      {task.projectName}
                    </TableCell>
                    <TableCell className="px-6 py-5">
                      <span className="inline-flex border border-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[1.1px] text-white">
                        {getPriorityLabel(task.priority)}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-5 text-[14px] text-white">
                      {formatDueDate(task.dueDate)}
                    </TableCell>
                    <TableCell className="px-6 py-5">
                      <span className={badgeClassName(task.displayStatus)}>
                        {statusMeta.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-6 py-5 text-right md:px-8">
                      <span className="text-[26px] font-medium leading-none tracking-[-0.36px] text-[#da291c]">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        )}
      </section>
    </section>
  )
}
