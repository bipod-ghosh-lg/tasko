'use client'

import type { Task } from '@/types'

type Status = Task['status']

const nextStatus: Record<Status, Status> = {
  TODO: 'IN_PROGRESS',
  IN_PROGRESS: 'DONE',
  DONE: 'TODO',
}

const statusLabels: Record<Status, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  DONE: 'Done',
}

const statusClasses: Record<Status, string> = {
  TODO: 'bg-gray-100 text-gray-600 hover:bg-gray-200',
  IN_PROGRESS: 'bg-blue-100 text-blue-700 hover:bg-blue-200',
  DONE: 'bg-green-100 text-green-700 hover:bg-green-200',
}

interface StatusToggleProps {
  status: Status
  onToggle: (next: Status) => void
}

export function StatusToggle({ status, onToggle }: StatusToggleProps) {
  return (
    <button
      onClick={() => onToggle(nextStatus[status])}
      className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${statusClasses[status]}`}
    >
      {statusLabels[status]}
    </button>
  )
}
