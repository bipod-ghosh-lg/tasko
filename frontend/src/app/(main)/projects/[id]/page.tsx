'use client'

import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { useProject } from '@/hooks/useProject'
import { TaskList } from '@/components/tasks/TaskList'
import { Spinner } from '@/components/ui/Spinner'

export default function ProjectPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { project, loading, error } = useProject(id)

  if (loading) return <Spinner />

  if (error || !project) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="mb-4 text-gray-500">Project not found.</p>
        <Link href="/dashboard" className="text-sm text-blue-600 hover:underline">
          Back to dashboard
        </Link>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="mb-2 inline-flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600"
        >
          ← Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div
            className="h-4 w-4 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
        </div>
        {project.description && (
          <p className="mt-1 text-sm text-gray-500">{project.description}</p>
        )}
      </div>

      <TaskList projectId={id} />
    </div>
  )
}
