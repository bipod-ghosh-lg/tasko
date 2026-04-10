import { describe, it, expect, beforeEach, afterAll } from 'vitest'
import { buildTestApp, cleanDb } from './helpers/testClient'
import { signToken } from '../src/utils/jwt'

const app = await buildTestApp()

beforeEach(async () => await cleanDb())
afterAll(async () => await app.close())

describe('POST /auth/register', () => {
  it('creates a user and returns a JWT', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'alice@example.com', password: 'password123', name: 'Alice' },
    })
    expect(res.statusCode).toBe(201)
    const body = JSON.parse(res.body)
    expect(body.data.token).toBeDefined()
    expect(body.data.user.email).toBe('alice@example.com')
    expect(body.data.user.name).toBe('Alice')
    expect(body.data.user.passwordHash).toBeUndefined()
  })

  it('rejects duplicate email', async () => {
    await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'dup@example.com', password: 'password123', name: 'Dup' },
    })
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'dup@example.com', password: 'password123', name: 'Dup2' },
    })
    expect(res.statusCode).toBe(400)
    expect(JSON.parse(res.body).error).toBeDefined()
  })

  it('rejects invalid email', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'not-an-email', password: 'password123', name: 'Alice' },
    })
    expect(res.statusCode).toBe(400)
  })

  it('rejects short password', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'alice@example.com', password: 'short', name: 'Alice' },
    })
    expect(res.statusCode).toBe(400)
  })
})

describe('POST /auth/login', () => {
  beforeEach(async () => {
    await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'login@example.com', password: 'password123', name: 'Login User' },
    })
  })

  it('returns token on valid credentials', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'login@example.com', password: 'password123' },
    })
    expect(res.statusCode).toBe(200)
    const body = JSON.parse(res.body)
    expect(body.data.token).toBeDefined()
    expect(body.data.user.email).toBe('login@example.com')
  })

  it('returns 401 on wrong password', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'login@example.com', password: 'wrongpassword' },
    })
    expect(res.statusCode).toBe(401)
  })

  it('returns 401 on unknown email', async () => {
    const res = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: { email: 'nobody@example.com', password: 'password123' },
    })
    expect(res.statusCode).toBe(401)
  })
})

describe('GET /auth/me', () => {
  it('returns user with valid token', async () => {
    const reg = await app.inject({
      method: 'POST',
      url: '/auth/register',
      payload: { email: 'me@example.com', password: 'password123', name: 'Me User' },
    })
    const { data } = JSON.parse(reg.body)

    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { Authorization: `Bearer ${data.token}` },
    })
    expect(res.statusCode).toBe(200)
    expect(JSON.parse(res.body).data.email).toBe('me@example.com')
  })

  it('returns 401 without token', async () => {
    const res = await app.inject({ method: 'GET', url: '/auth/me' })
    expect(res.statusCode).toBe(401)
  })

  it('returns 401 with expired/invalid token', async () => {
    const res = await app.inject({
      method: 'GET',
      url: '/auth/me',
      headers: { Authorization: 'Bearer invalidtoken' },
    })
    expect(res.statusCode).toBe(401)
  })
})
