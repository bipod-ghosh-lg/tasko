'use client'

import { Badge } from '@/components/ui/Badge'
import { StatusToggle } from './StatusToggle'
import type { Task } from '@/types'

interface TaskCardProps {
  task: Task
  onStatusChange: (taskId: string, next: Task['status']) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

export function TaskCard({ task, onStatusChange, onEdit, onDelete }: TaskCardProps) {
  return (
    <div className="flex items-start gap-3 rounded-lg border border-gray-100 bg-white p-4 shadow-sm">
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium ${task.status === 'DONE' ? 'line-through text-gray-400' : 'text-gray-900'}`}>
          {task.title}
        </p>
        {task.description && (
          <p className="mt-1 text-xs text-gray-500 line-clamp-2">{task.description}</p>
        )}
        {task.dueDate && (
          <p className="mt-1 text-xs text-gray-400">
            Due {new Date(task.dueDate).toLocaleDateString()}
          </p>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Badge priority={task.priority} />
        <StatusToggle
          status={task.status}
          onToggle={next => onStatusChange(task.id, next)}
        />
        {/* Edit */}
        <button
          onClick={() => onEdit(task)}
          className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
          title="Edit task"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
        </button>
        {/* Delete */}
        <button
          onClick={() => onDelete(task.id)}
          className="rounded p-1 text-gray-400 hover:bg-red-50 hover:text-red-600"
          title="Delete task"
        >
          <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
            <path
              fillRule="evenodd"
              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  )
}
