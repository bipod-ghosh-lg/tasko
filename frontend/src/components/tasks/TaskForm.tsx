'use client'

import { useState, FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import type { Task } from '@/types'

interface TaskFormData {
  title: string
  description?: string
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  dueDate?: string
}

interface TaskFormProps {
  onSubmit: (data: TaskFormData) => Promise<void>
  onCancel: () => void
  initialValues?: Partial<Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>>
  submitLabel?: string
}

export function TaskForm({ onSubmit, onCancel, initialValues, submitLabel }: TaskFormProps) {
  const [title, setTitle] = useState(initialValues?.title ?? '')
  const [description, setDescription] = useState(initialValues?.description ?? '')
  const [priority, setPriority] = useState<'LOW' | 'MEDIUM' | 'HIGH'>(
    initialValues?.priority ?? 'MEDIUM'
  )
  const [dueDate, setDueDate] = useState(
    initialValues?.dueDate ? initialValues.dueDate.slice(0, 10) : ''
  )
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSubmit({
        title,
        description: description || undefined,
        priority,
        dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task')
    } finally {
      setLoading(false)
    }
  }

  const label = submitLabel ?? (initialValues ? 'Save changes' : 'Add task')

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        id="task-title"
        label="Task title"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        required
      />
      <Input
        id="task-description"
        label="Description (optional)"
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Add more details…"
      />
      <div>
        <label className="mb-1 block text-sm font-medium text-gray-700">Priority</label>
        <select
          value={priority}
          onChange={e => setPriority(e.target.value as 'LOW' | 'MEDIUM' | 'HIGH')}
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="LOW">Low</option>
          <option value="MEDIUM">Medium</option>
          <option value="HIGH">High</option>
        </select>
      </div>
      <Input
        id="task-due-date"
        label="Due date (optional)"
        type="date"
        value={dueDate}
        onChange={e => setDueDate(e.target.value)}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Saving…' : label}
        </Button>
      </div>
    </form>
  )
}
