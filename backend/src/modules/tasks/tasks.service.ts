import { prisma } from '../../db'
import { NotFoundError } from '../../utils/errors'
import type { CreateTaskInput, UpdateTaskInput, TaskQuery } from './tasks.schema'

export async function listTasks(projectId: string, userId: string, query: TaskQuery) {
  // Verify ownership
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
  })
  if (!project) throw new NotFoundError('Project not found')

  return prisma.task.findMany({
    where: {
      projectId,
      ...(query.status ? { status: query.status } : {}),
      ...(query.priority ? { priority: query.priority } : {}),
    },
    orderBy: { createdAt: 'desc' },
  })
}

export async function createTask(
  projectId: string,
  input: CreateTaskInput,
  userId: string
) {
  // Verify ownership
  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: userId },
  })
  if (!project) throw new NotFoundError('Project not found')

  return prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      projectId,
    },
  })
}

export async function updateTask(
  taskId: string,
  input: UpdateTaskInput,
  userId: string
) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      project: { ownerId: userId },
    },
  })
  if (!task) throw new NotFoundError('Task not found')

  return prisma.task.update({
    where: { id: taskId },
    data: {
      ...input,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
    },
  })
}

export async function deleteTask(taskId: string, userId: string) {
  const task = await prisma.task.findFirst({
    where: {
      id: taskId,
      project: { ownerId: userId },
    },
  })
  if (!task) throw new NotFoundError('Task not found')

  await prisma.task.delete({ where: { id: taskId } })
}
