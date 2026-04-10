import { FastifyRequest, FastifyReply } from 'fastify'
import { registerSchema, loginSchema } from './auth.schema'
import { registerUser, loginUser, getCurrentUser } from './auth.service'

export async function registerController(request: FastifyRequest, reply: FastifyReply) {
  const input = registerSchema.parse(request.body)
  const result = await registerUser(input)
  return reply.status(201).send({ data: result })
}

export async function loginController(request: FastifyRequest, reply: FastifyReply) {
  const input = loginSchema.parse(request.body)
  const result = await loginUser(input)
  return reply.status(200).send({ data: result })
}

export async function meController(request: FastifyRequest, reply: FastifyReply) {
  const user = await getCurrentUser(request.user.userId)
  return reply.status(200).send({ data: user })
}
