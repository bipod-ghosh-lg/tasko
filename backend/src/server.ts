import Fastify from 'fastify'
import cors from '@fastify/cors'
import { authRoutes } from './modules/auth/auth.routes'
import { projectsRoutes } from './modules/projects/projects.routes'
import { tasksRoutes } from './modules/tasks/tasks.routes'
import { errorHandler } from './plugins/errorHandler'

export async function buildServer() {
  const app = Fastify({ logger: true })

  await app.register(cors, {
    origin: process.env.FRONTEND_URL ?? 'http://localhost:3000',
    credentials: true,
  })

  app.setErrorHandler(errorHandler)

  await app.register(authRoutes, { prefix: '/auth' })
  await app.register(projectsRoutes, { prefix: '/projects' })
  await app.register(tasksRoutes, { prefix: '/tasks' })

  return app
}
