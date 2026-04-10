import { FastifyInstance } from 'fastify'
import { authenticate } from '../../plugins/authenticate'
import {
  listProjectsController,
  createProjectController,
  getProjectController,
  updateProjectController,
  deleteProjectController,
} from './projects.controller'
import { listTasksController, createTaskController } from '../tasks/tasks.controller'

export async function projectsRoutes(app: FastifyInstance) {
  app.get('/', { preHandler: authenticate }, listProjectsController)
  app.post('/', { preHandler: authenticate }, createProjectController)
  app.get('/:id', { preHandler: authenticate }, getProjectController)
  app.patch('/:id', { preHandler: authenticate }, updateProjectController)
  app.delete('/:id', { preHandler: authenticate }, deleteProjectController)

  // Nested task routes
  app.get('/:id/tasks', { preHandler: authenticate }, listTasksController)
  app.post('/:id/tasks', { preHandler: authenticate }, createTaskController)
}
