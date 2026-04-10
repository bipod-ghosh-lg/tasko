'use client'

import { useState } from 'react'
import { ProjectCard } from './ProjectCard'
import { ProjectForm } from './ProjectForm'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { Spinner } from '@/components/ui/Spinner'
import { useProjects } from '@/hooks/useProjects'

export function ProjectGrid() {
  const { projects, loading, error, createProject } = useProjects()
  const [showModal, setShowModal] = useState(false)

  const handleCreate = async (data: { name: string; description?: string; color: string }) => {
    await createProject(data)
    setShowModal(false)
  }

  if (loading) return <Spinner />
  if (error) return <p className="text-red-600">{error}</p>

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
        <Button onClick={() => setShowModal(true)}>+ New Project</Button>
      </div>

      {projects.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-16 text-center">
          <p className="mb-2 text-lg font-medium text-gray-500">No projects yet</p>
          <p className="mb-6 text-sm text-gray-400">Create your first project to get started</p>
          <Button onClick={() => setShowModal(true)}>Create project</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {showModal && (
        <Modal title="New project" onClose={() => setShowModal(false)}>
          <ProjectForm onSubmit={handleCreate} onCancel={() => setShowModal(false)} />
        </Modal>
      )}
    </div>
  )
}
