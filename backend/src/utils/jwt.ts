import jwt from 'jsonwebtoken'
import { config } from '../config'

export interface JwtPayload {
  userId: string
  email: string
}

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] })

export const verifyToken = (token: string): JwtPayload =>
  jwt.verify(token, config.JWT_SECRET) as JwtPayload
