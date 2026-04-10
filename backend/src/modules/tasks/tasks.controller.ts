import { FastifyRequest, FastifyReply } from 'fastify'
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
  taskParamsSchema,
  projectParamsSchema,
} from './tasks.schema'
import { listTasks, createTask, updateTask, deleteTask } from './tasks.service'

export async function listTasksController(
  request: FastifyRequest<{ Params: { id: string }; Querystring: Record<string, string> }>,
  reply: FastifyReply
) {
  const { id } = projectParamsSchema.parse(request.params)
  const query = taskQuerySchema.parse(request.query)
  const tasks = await listTasks(id, request.user.userId, query)
  return reply.status(200).send({ data: tasks })
}

export async function createTaskController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = projectParamsSchema.parse(request.params)
  const input = createTaskSchema.parse(request.body)
  const task = await createTask(id, input, request.user.userId)
  return reply.status(201).send({ data: task })
}

export async function updateTaskController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = taskParamsSchema.parse(request.params)
  const input = updateTaskSchema.parse(request.body)
  const task = await updateTask(id, input, request.user.userId)
  return reply.status(200).send({ data: task })
}

export async function deleteTaskController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = taskParamsSchema.parse(request.params)
  await deleteTask(id, request.user.userId)
  return reply.status(200).send({ data: null })
}
