import type { Brand } from '@repo/utils'
import z from 'zod'
import type { Teacher } from '../teacher/teacher.js'
import type { User } from '../user/user.js'

export type SessionId = Brand<string, 'SessionId'>
export const SessionIdSchema = z.string().transform((id) => id as SessionId)

export type SessionToken = Brand<string, 'SessionToken'>

export interface Session {
  id: SessionId
  secretHash: string
  userId: User['id']
  createdAt: Date
  lastVerifiedAt: Date
}

export interface JWTSessionPayload {
  sessionId: Session['id']
  user: {
    id: User['id']
    role: User['roles']
    teacherId: Teacher['id'] | null
  }
}
