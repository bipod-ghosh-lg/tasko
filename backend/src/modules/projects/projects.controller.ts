import { FastifyRequest, FastifyReply } from 'fastify'
import { createProjectSchema, updateProjectSchema, projectParamsSchema } from './projects.schema'
import {
  listProjects,
  createProject,
  getProjectById,
  updateProject,
  deleteProject,
} from './projects.service'

export async function listProjectsController(request: FastifyRequest, reply: FastifyReply) {
  const projects = await listProjects(request.user.userId)
  return reply.status(200).send({ data: projects })
}

export async function createProjectController(request: FastifyRequest, reply: FastifyReply) {
  const input = createProjectSchema.parse(request.body)
  const project = await createProject(input, request.user.userId)
  return reply.status(201).send({ data: project })
}

export async function getProjectController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = projectParamsSchema.parse(request.params)
  const project = await getProjectById(id, request.user.userId)
  return reply.status(200).send({ data: project })
}

export async function updateProjectController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = projectParamsSchema.parse(request.params)
  const input = updateProjectSchema.parse(request.body)
  const project = await updateProject(id, input, request.user.userId)
  return reply.status(200).send({ data: project })
}

export async function deleteProjectController(
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) {
  const { id } = projectParamsSchema.parse(request.params)
  await deleteProject(id, request.user.userId)
  return reply.status(200).send({ data: null })
}
