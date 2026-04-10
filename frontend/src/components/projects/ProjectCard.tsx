'use client'

import Link from 'next/link'
import type { Project } from '@/types'

interface ProjectCardProps {
  project: Project
}

export function ProjectCard({ project }: ProjectCardProps) {
  return (
    <Link href={`/projects/${project.id}`} className="block">
      <div className="group rounded-xl bg-white p-5 shadow-sm ring-1 ring-gray-200 transition-shadow hover:shadow-md">
        <div className="mb-3 flex items-center gap-3">
          <div
            className="h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: project.color }}
          />
          <h3 className="truncate font-semibold text-gray-900 group-hover:text-blue-600">
            {project.name}
          </h3>
        </div>
        {project.description && (
          <p className="mb-3 line-clamp-2 text-sm text-gray-500">{project.description}</p>
        )}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">
            {new Date(project.createdAt).toLocaleDateString()}
          </span>
          {project._count !== undefined && (
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
              {project._count.tasks} task{project._count.tasks !== 1 ? 's' : ''}
            </span>
          )}
        </div>
      </div>
    </Link>
  )
}
