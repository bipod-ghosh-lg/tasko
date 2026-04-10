import { FastifyInstance } from 'fastify'
import { authenticate } from '../../plugins/authenticate'
import { registerController, loginController, meController } from './auth.controller'

export async function authRoutes(app: FastifyInstance) {
  app.post('/register', registerController)
  app.post('/login', loginController)
  app.get('/me', { preHandler: authenticate }, meController)
}
