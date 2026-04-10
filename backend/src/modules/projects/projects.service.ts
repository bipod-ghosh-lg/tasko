import { prisma } from '../../db'
import { NotFoundError } from '../../utils/errors'
import type { CreateProjectInput, UpdateProjectInput } from './projects.schema'

export async function listProjects(userId: string) {
  return prisma.project.findMany({
    where: { ownerId: userId },
    include: { _count: { select: { tasks: true } } },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createProject(input: CreateProjectInput, userId: string) {
  return prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      color: input.color,
      ownerId: userId,
    },
    include: { _count: { select: { tasks: true } } },
  })
}

export async function getProjectById(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
    include: { _count: { select: { tasks: true } } },
  })
  if (!project) throw new NotFoundError('Project not found')
  return project
}

export async function updateProject(
  projectId: string,
  input: UpdateProjectInput,
  userId: string
) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
  })
  if (!project) throw new NotFoundError('Project not found')

  return prisma.project.update({
    where: { id: projectId },
    data: input,
    include: { _count: { select: { tasks: true } } },
  })
}

export async function deleteProject(projectId: string, userId: string) {
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
  })
  if (!project) throw new NotFoundError('Project not found')

  await prisma.project.delete({ where: { id: projectId } })
}
