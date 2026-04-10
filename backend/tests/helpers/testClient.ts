import { buildServer } from '../../src/server'
import { prisma } from '../../src/db'
import { signToken } from '../../src/utils/jwt'

export async function buildTestApp() {
  const app = await buildServer()
  await app.ready()
  return app
}

export async function seedUser(overrides: Record<string, unknown> = {}) {
  return prisma.user.create({
    data: {
      email: 'test@example.com',
      passwordHash: 'hash',
      name: 'Test User',
      ...overrides,
    },
  })
}

export function makeToken(userId: string, email: string) {
  return signToken({ userId, email })
}

export async function cleanDb() {
  await prisma.task.deleteMany()
  await prisma.project.deleteMany()
  await prisma.user.deleteMany()
}
