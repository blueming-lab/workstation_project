import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import {
  buildDashboardTasks,
  TaskDashboard,
} from '@/features/tasks/task-dashboard'

describe('buildDashboardTasks', () => {
  const now = new Date('2026-06-18T09:00:00.000Z')

  it('keeps only incomplete tasks due within 3 days and sorts by priority then due date', () => {
    const tasks = buildDashboardTasks({
      now,
      rawTasks: [
        {
          id: 't-1',
          title: 'Write weekly report',
          status: 'IN_PROGRESS',
          priority: 'MEDIUM',
          dueDate: new Date('2026-06-19T09:00:00.000Z'),
          project: { name: 'Alpha' },
          assignee: { id: 'user-1', name: 'Kim' },
        },
        {
          id: 't-2',
          title: 'Patch production bug',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          dueDate: new Date('2026-06-20T09:00:00.000Z'),
          project: { name: 'Beta' },
          assignee: { id: 'user-1', name: 'Kim' },
        },
        {
          id: 't-3',
          title: 'Already done task',
          status: 'DONE',
          priority: 'HIGH',
          dueDate: new Date('2026-06-19T09:00:00.000Z'),
          project: { name: 'Gamma' },
          assignee: { id: 'user-1', name: 'Kim' },
        },
        {
          id: 't-4',
          title: 'Future task',
          status: 'IN_PROGRESS',
          priority: 'HIGH',
          dueDate: new Date('2026-06-25T09:00:00.000Z'),
          project: { name: 'Delta' },
          assignee: { id: 'user-1', name: 'Kim' },
        },
        {
          id: 't-5',
          title: 'Overdue review',
          status: 'IN_REVIEW',
          priority: 'HIGH',
          dueDate: new Date('2026-06-17T09:00:00.000Z'),
          project: { name: 'Alpha' },
          assignee: { id: 'user-1', name: 'Kim' },
        },
      ],
    })

    expect(tasks.map((task) => task.title)).toEqual([
      'Overdue review',
      'Patch production bug',
      'Write weekly report',
    ])
    expect(tasks[0].displayStatus).toBe('DELAYED')
  })
})

describe('TaskDashboard', () => {
  it('renders an empty state when there are no due-soon tasks', () => {
    const html = renderToStaticMarkup(
      <TaskDashboard
        userName="Kim"
        tasks={[]}
        summary={{
          total: 0,
          inProgress: 0,
          inReview: 0,
          delayed: 0,
        }}
      />
    )

    expect(html).toContain('마감 3일 이내 업무가 없습니다')
  })
})
