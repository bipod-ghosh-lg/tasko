'use client'

import { useState, FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'

interface ProjectFormProps {
  onSubmit: (data: { name: string; description?: string; color: string }) => Promise<void>
  onCancel: () => void
}

const COLORS = [
  '#3b82f6', '#10b981', '#f59e0b', '#ef4444',
  '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16',
]

export function ProjectForm({ onSubmit, onCancel }: ProjectFormProps) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#3b82f6')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSubmit({ name, description: description || undefined, color })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create project')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Input
        id="project-name"
        label="Project name"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="My project"
        required
      />
      <Input
        id="project-description"
        label="Description (optional)"
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="What is this project about?"
      />
      <div>
        <p className="mb-2 text-sm font-medium text-gray-700">Color</p>
        <div className="flex gap-2">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full transition-transform ${
                color === c ? 'scale-125 ring-2 ring-offset-2' : ''
              }`}
              style={{ backgroundColor: c, ringColor: c }}
              aria-label={`Select color ${c}`}
            />
          ))}
        </div>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading ? 'Creating…' : 'Create project'}
        </Button>
      </div>
    </form>
  )
}
