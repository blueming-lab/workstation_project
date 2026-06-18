import { describe, expect, it } from 'vitest'
import { getDisplayTaskStatus } from '@/features/tasks/task-status'

describe('getDisplayTaskStatus', () => {
  const now = new Date('2026-06-18T09:00:00.000Z')

  it('returns DONE for completed tasks', () => {
    expect(
      getDisplayTaskStatus({
        status: 'DONE',
        dueDate: new Date('2026-06-17T09:00:00.000Z'),
        now,
      })
    ).toBe('DONE')
  })

  it('returns DELAYED for overdue incomplete tasks', () => {
    expect(
      getDisplayTaskStatus({
        status: 'IN_PROGRESS',
        dueDate: new Date('2026-06-17T09:00:00.000Z'),
        now,
      })
    ).toBe('DELAYED')
  })

  it('returns IN_REVIEW for review tasks that are not overdue', () => {
    expect(
      getDisplayTaskStatus({
        status: 'IN_REVIEW',
        dueDate: new Date('2026-06-20T09:00:00.000Z'),
        now,
      })
    ).toBe('IN_REVIEW')
  })

  it('returns IN_PROGRESS for active tasks that are not overdue', () => {
    expect(
      getDisplayTaskStatus({
        status: 'IN_PROGRESS',
        dueDate: new Date('2026-06-20T09:00:00.000Z'),
        now,
      })
    ).toBe('IN_PROGRESS')
  })
})
