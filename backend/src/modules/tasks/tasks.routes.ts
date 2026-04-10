import { FastifyInstance } from 'fastify'
import { authenticate } from '../../plugins/authenticate'
import { updateTaskController, deleteTaskController } from './tasks.controller'

// GET /projects/:id/tasks and POST /projects/:id/tasks are registered
// inside projects.routes.ts to keep URL nesting consistent.
// This file handles the flat /tasks/:id routes.
export async function tasksRoutes(app: FastifyInstance) {
  app.patch('/:id', { preHandler: authenticate }, updateTaskController)
  app.delete('/:id', { preHandler: authenticate }, deleteTaskController)
}
