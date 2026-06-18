export type StoredTaskStatus = 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE'
export type DisplayTaskStatus =
  | StoredTaskStatus
  | 'DELAYED'

export function getDisplayTaskStatus({
  status,
  dueDate,
  now = new Date(),
}: {
  status: StoredTaskStatus
  dueDate: Date
  now?: Date
}): DisplayTaskStatus {
  if (status === 'DONE') return 'DONE'
  if (dueDate.getTime() < now.getTime()) return 'DELAYED'
  if (status === 'IN_REVIEW') return 'IN_REVIEW'
  return 'IN_PROGRESS'
}
