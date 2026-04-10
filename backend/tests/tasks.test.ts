import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import { buildTestApp, cleanDb, makeToken } from './helpers/testClient'
import { prisma } from '../src/db'
import { hashPassword } from '../src/utils/password'

const app = await buildTestApp()

async function createUser(email: string) {
  const passwordHash = await hashPassword('password123')
  return prisma.user.create({ data: { email, passwordHash, name: 'Test User' } })
}

async function createProject(ownerId: string, name = 'Test Project') {
  return prisma.project.create({ data: { name, ownerId } })
}

beforeEach(async () => await cleanDb())
afterAll(async () => await app.close())

describe('GET /projects/:id/tasks', () => {
  it('returns all tasks for a project', async () => {
    const user = await createUser('u@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)
    await prisma.task.createMany({
      data: [
        { title: 'Task 1', projectId: project.id },
        { title: 'Task 2', projectId: project.id, status: 'DONE' },
      ],
    })

    const res = await app.inject({
      method: 'GET',
      url: `/projects/${project.id}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).data).toHaveLength(2)
  })

  it('filters by status', async () => {
    const user = await createUser('u2@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)
    await prisma.task.createMany({
      data: [
        { title: 'Todo Task', projectId: project.id, status: 'TODO' },
        { title: 'Done Task', projectId: project.id, status: 'DONE' },
      ],
    })

    const res = await app.inject({
      method: 'GET',
      url: `/projects/${project.id}/tasks?status=TODO`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    const { data } = JSON.parse(res.body)
    expect(data).toHaveLength(1)
    expect(data[0].status).toBe('TODO')
  })

  it('filters by priority', async () => {
    const user = await createUser('u3@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)
    await prisma.task.createMany({
      data: [
        { title: 'High Task', projectId: project.id, priority: 'HIGH' },
        { title: 'Low Task', projectId: project.id, priority: 'LOW' },
      ],
    })

    const res = await app.inject({
      method: 'GET',
      url: `/projects/${project.id}/tasks?priority=HIGH`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    const { data } = JSON.parse(res.body)
    expect(data).toHaveLength(1)
    expect(data[0].priority).toBe('HIGH')
  })
})

describe('POST /projects/:id/tasks', () => {
  it('creates a task in the project', async () => {
    const user = await createUser('creator@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)

    const res = await app.inject({
      method: 'POST',
      url: `/projects/${project.id}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
      payload: { title: 'New Task', priority: 'HIGH' },
    })
    expect(res.statusCode).toBe(201)
    const { data } = JSON.parse(res.body)
    expect(data.title).toBe('New Task')
    expect(data.priority).toBe('HIGH')
    expect(data.projectId).toBe(project.id)
  })

  it('validates required fields', async () => {
    const user = await createUser('val@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)

    const res = await app.inject({
      method: 'POST',
      url: `/projects/${project.id}/tasks`,
      headers: { Authorization: `Bearer ${token}` },
      payload: {},
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('PATCH /tasks/:id', () => {
  it('updates task status', async () => {
    const user = await createUser('upd@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)
    const task = await prisma.task.create({
      data: { title: 'Task', projectId: project.id },
    })

    const res = await app.inject({
      method: 'PATCH',
      url: `/tasks/${task.id}`,
      headers: { Authorization: `Bearer ${token}` },
      payload: { status: 'IN_PROGRESS' },
    })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).data.status).toBe('IN_PROGRESS')
  })

  it('returns 404 for another user\'s task', async () => {
    const user1 = await createUser('tu1@example.com')
    const user2 = await createUser('tu2@example.com')
    const token2 = makeToken(user2.id, user2.email)
    const project = await createProject(user1.id)
    const task = await prisma.task.create({
      data: { title: 'Task', projectId: project.id },
    })

    const res = await app.inject({
      method: 'PATCH',
      url: `/tasks/${task.id}`,
      headers: { Authorization: `Bearer ${token2}` },
      payload: { status: 'DONE' },
    })
    expect(res.statusCode).toBe(404)
  })
})

describe('DELETE /tasks/:id', () => {
  it('deletes the task', async () => {
    const user = await createUser('del@example.com')
    const token = makeToken(user.id, user.email)
    const project = await createProject(user.id)
    const task = await prisma.task.create({
      data: { title: 'Task to delete', projectId: project.id },
    })

    const res = await app.inject({
      method: 'DELETE',
      url: `/tasks/${task.id}`,
      headers: { Authorization: `Bearer ${token}` },
    })
    expect(res.statusCode).toBe(200)
    const check = await prisma.task.findUnique({ where: { id: task.id } })
    expect(check).toBeNull()
  })

  it('returns 404 for another user\'s task', async () => {
    const user1 = await createUser('td1@example.com')
    const user2 = await createUser('td2@example.com')
    const token2 = makeToken(user2.id, user2.email)
    const project = await createProject(user1.id)
    const task = await prisma.task.create({
      data: { title: 'Task', projectId: project.id },
    })

    const res = await app.inject({
      method: 'DELETE',
      url: `/tasks/${task.id}`,
      headers: { Authorization: `Bearer ${token2}` },
    })
    expect(res.statusCode).toBe(404)
  })
})
