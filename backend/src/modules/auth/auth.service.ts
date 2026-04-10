import { prisma } from '../../db'
import { hashPassword, comparePassword } from '../../utils/password'
import { signToken } from '../../utils/jwt'
import { ValidationError, UnauthorizedError } from '../../utils/errors'
import type { RegisterInput, LoginInput } from './auth.schema'

export async function registerUser(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } })
  if (existing) {
    throw new ValidationError('Email already in use')
  }

  const passwordHash = await hashPassword(input.password)
  const user = await prisma.user.create({
    data: {
      email: input.email,
      passwordHash,
      name: input.name,
    },
    select: { id: true, email: true, name: true, createdAt: true },
  })

  const token = signToken({ userId: user.id, email: user.email })
  return { token, user }
}

export async function loginUser(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } })
  if (!user) {
    throw new UnauthorizedError('Invalid email or password')
  }

  const valid = await comparePassword(input.password, user.passwordHash)
  if (!valid) {
    throw new UnauthorizedError('Invalid email or password')
  }

  const token = signToken({ userId: user.id, email: user.email })
  const { passwordHash: _, ...safeUser } = user
  return { token, user: safeUser }
}

export async function getCurrentUser(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, createdAt: true },
  })
  if (!user) {
    throw new UnauthorizedError('User not found')
  }
  return user
}
