import { FastifyError, FastifyRequest, FastifyReply } from 'fastify'
import { ZodError } from 'zod'
import { AppError } from '../utils/errors'

export function errorHandler(
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply
) {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      error: error.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', '),
    })
  }
  if (error instanceof AppError) {
    return reply.status(error.statusCode).send({ error: error.message })
  }
  request.log.error(error)
  return reply.status(500).send({ error: 'Internal server error' })
}
