'use client'

import { useState } from 'react'
import { TaskCard } from './TaskCard'
import { TaskForm } from './TaskForm'
import { TaskFilters } from './TaskFilters'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { useTasks } from '@/hooks/useTasks'
import type { Task } from '@/types'

type FilterValue = 'ALL' | 'TODO' | 'IN_PROGRESS' | 'DONE'

interface TaskListProps {
  projectId: string
}

export function TaskList({ projectId }: TaskListProps) {
  const [filter, setFilter] = useState<FilterValue>('ALL')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const { tasks, loading, error, createTask, updateTask, deleteTask } = useTasks(
    projectId,
    filter === 'ALL' ? undefined : filter
  )

  const handleStatusChange = async (taskId: string, next: Task['status']) => {
    await updateTask(taskId, { status: next })
  }

  const handleCreate = async (data: Parameters<typeof createTask>[0]) => {
    await createTask(data)
    setShowCreateModal(false)
  }

  const handleEdit = async (data: Parameters<typeof createTask>[0]) => {
    if (!editingTask) return
    await updateTask(editingTask.id, data)
    setEditingTask(null)
  }

  const handleDelete = async (taskId: string) => {
    if (!confirm('Delete this task?')) return
    await deleteTask(taskId)
  }

  if (loading) return <Spinner />
  if (error) return <p className="text-red-600">{error}</p>

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <TaskFilters active={filter} onChange={setFilter} />
        <Button size="sm" onClick={() => setShowCreateModal(true)}>
          + Add task
        </Button>
      </div>

      {tasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-12 text-center">
          <p className="text-sm text-gray-400">
            {filter === 'ALL'
              ? 'No tasks yet. Add your first task!'
              : `No ${filter.toLowerCase().replace('_', ' ')} tasks.`}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onStatusChange={handleStatusChange}
              onEdit={setEditingTask}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Create modal */}
      {showCreateModal && (
        <Modal title="Add task" onClose={() => setShowCreateModal(false)}>
          <TaskForm
            onSubmit={handleCreate}
            onCancel={() => setShowCreateModal(false)}
          />
        </Modal>
      )}

      {/* Edit modal */}
      {editingTask && (
        <Modal title="Edit task" onClose={() => setEditingTask(null)}>
          <TaskForm
            initialValues={editingTask}
            submitLabel="Save changes"
            onSubmit={handleEdit}
            onCancel={() => setEditingTask(null)}
          />
        </Modal>
      )}
    </div>
  )
}
