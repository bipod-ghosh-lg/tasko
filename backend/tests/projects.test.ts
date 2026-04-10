import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import { buildTestApp, cleanDb, makeToken } from './helpers/testClient'
import { prisma } from '../src/db'
import { hashPassword } from '../src/utils/password'

const app = await buildTestApp()

async function createUser(email: string, name = 'Test User') {
  const passwordHash = await hashPassword('password123')
  return prisma.user.create({ data: { email, passwordHash, name } })
}

beforeEach(async () => await cleanDb())
afterAll(async () => await app.close())

describe('GET /projects', () => {
  it('returns only the caller\'s projects', async () => {
    const user1 = await createUser('user1@example.com')
    const user2 = await createUser('user2@example.com')
    const token1 = makeToken(user1.id, user1.email)

    await prisma.project.create({ data: { name: 'User1 Project', ownerId: user1.id } })
    await prisma.project.create({ data: { name: 'User2 Project', ownerId: user2.id } })

    const res = await app.inject({
      method: 'GET',
      url: '/projects',
      headers: { Authorization: `Bearer ${token1}` },
    })
    expect(res.statusCode).toBe(200)
    const { data } = JSON.parse(res.body)
    expect(data).toHaveLength(1)
    expect(data[0].name).toBe('User1 Project')
  })

  it('returns empty array when user has no projects', async () => {
    const user = await createUser('empty@example.com')
    const token = makeToken(user.id, user.email)

    const res = await app.inject({
      method: 'GET',
      url: '/projects',
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).data).toEqual([])
  })
})

describe('POST /projects', () => {
  it('creates and returns a project', async () => {
    const user = await createUser('creator@example.com')
    const token = makeToken(user.id, user.email)

    const res = await app.inject({
      method: 'POST',
      url: '/projects',
      headers: { Authorization: `Bearer ${token}` },
      payload: { name: 'My Project', description: 'A test project', color: '#ff0000' },
    })
    expect(res.statusCode).toBe(201)
    const { data } = JSON.parse(res.body)
    expect(data.name).toBe('My Project')
    expect(data.ownerId).toBe(user.id)
    expect(data._count.tasks).toBe(0)
  })

  it('validates required fields', async () => {
    const user = await createUser('val@example.com')
    const token = makeToken(user.id, user.email)

    const res = await app.inject({
      method: 'POST',
      url: '/projects',
      headers: { Authorization: `Bearer ${token}` },
      payload: {},
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('GET /projects/:id', () => {
  it('returns project with task count', async () => {
    const user = await createUser('owner@example.com')
    const token = makeToken(user.id, user.email)
    const project = await prisma.project.create({ data: { name: 'P1', ownerId: user.id } })

    const res = await app.inject({
      method: 'GET',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    const { data } = JSON.parse(res.body)
    expect(data.id).toBe(project.id)
    expect(data._count).toBeDefined()
  })

  it('returns 404 for another user\'s project', async () => {
    const user1 = await createUser('u1@example.com')
    const user2 = await createUser('u2@example.com')
    const token2 = makeToken(user2.id, user2.email)
    const project = await prisma.project.create({ data: { name: 'P1', ownerId: user1.id } })

    const res = await app.inject({
      method: 'GET',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token2}` },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('PATCH /projects/:id', () => {
  it('updates project fields', async () => {
    const user = await createUser('patch@example.com')
    const token = makeToken(user.id, user.email)
    const project = await prisma.project.create({ data: { name: 'Original', ownerId: user.id } })

    const res = await app.inject({
      method: 'PATCH',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token}` },
      payload: { name: 'Updated' },
    })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).data.name).toBe('Updated')
  })

  it('returns 404 for another user\'s project', async () => {
    const user1 = await createUser('pu1@example.com')
    const user2 = await createUser('pu2@example.com')
    const token2 = makeToken(user2.id, user2.email)
    const project = await prisma.project.create({ data: { name: 'P1', ownerId: user1.id } })

    const res = await app.inject({
      method: 'PATCH',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token2}` },
      payload: { name: 'Hacked' },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('DELETE /projects/:id', () => {
  it('deletes the project', async () => {
    const user = await createUser('del@example.com')
    const token = makeToken(user.id, user.email)
    const project = await prisma.project.create({ data: { name: 'To Delete', ownerId: user.id } })

    const res = await app.inject({
      method: 'DELETE',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)

    const check = await prisma.project.findUnique({ where: { id: project.id } })
    expect(check).toBeNull()
  })

  it('returns 404 for another user\'s project', async () => {
    const user1 = await createUser('du1@example.com')
    const user2 = await createUser('du2@example.com')
    const token2 = makeToken(user2.id, user2.email)
    const project = await prisma.project.create({ data: { name: 'P1', ownerId: user1.id } })

    const res = await app.inject({
      method: 'DELETE',
      url: `/projects/${project.id}`,
      headers: { Authorization: `Bearer ${token2}` },
    })
    expect(res.statusCode).toBe(404)
  })
})
