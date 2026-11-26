import { SystemError, sleep } from '@repo/utils'
import { hashWithSha256, secureCompareStrings } from '@repo/utils/node'
import z from 'zod'
import type { HTTPRequestContext } from '#api/library/context/request-context.js'
import type {
  Session,
  SessionToken,
} from '#api/library/entites/session/session.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import type { User } from '#api/library/entites/user/user.js'
import { Service } from '../service.js'
import { hashPassword, verifyPasswordHash } from '../user/helper.js'
import { createSession, parseSessionToken } from './auth/session.js'
import { createSessionJWT, validateSessionJWT } from './auth/session-jwt.js'
import {
  JWT_SECRET,
  JWT_SESSION_TOKEN_EXPIRATION_SECONDS,
  PASSWORD_RESET_TOKEN_MAX_AGE_SECONDS,
  SESSION_INACTIVITY_CHECK_INTERVAL_SECONDS,
  SESSION_INACTIVITY_TIMEOUT_SECONDS,
  SESSION_MAX_AGE_SECONDS,
} from './const.js'
import type { SessionOutput } from './dto/output.js'
import type { ValidSession } from './types.js'

export class SessionService extends Service {
  private getHttpSession(): HTTPRequestContext['session'] | null {
    const requestContext = this.ctx.getRequestContext()

    if (requestContext.entrypoint === 'http') {
      return requestContext.session || null
    }

    return null
  }

  private async getSession(sessionId: Session['id']): Promise<Session | null> {
    const [session] = await this.ctx.store.sessions.getAll({
      ids: [sessionId],
    })

    if (!session) {
      return null
    }

    const now = new Date()

    const hasReachedMaxAge =
      now.getTime() - session.createdAt.getTime() >=
      SESSION_MAX_AGE_SECONDS * 1000

    if (hasReachedMaxAge) {
      await this.deleteSession(session)
      return null
    }

    const hasReachedInactivityTimeout =
      now.getTime() - session.lastVerifiedAt.getTime() >=
      SESSION_INACTIVITY_TIMEOUT_SECONDS * 1000

    if (hasReachedInactivityTimeout) {
      await this.deleteSession(session)
      return null
    }

    return session
  }

  private async deleteSession(session: Session): Promise<void> {
    await this.ctx.store.transactions.start(async () => {
      await this.ctx.store.sessions.delete(session.id)
    })
  }

  public async validateSessionToken(sessionToken: SessionToken): Promise<
    | {
        success: boolean
        session: ValidSession
        sessionJWT: string
      }
    | {
        success: false
      }
  > {
    const parsedSessionToken = parseSessionToken(sessionToken)

    if (!parsedSessionToken) {
      return {
        success: false,
      }
    }

    const session = await this.getSession(parsedSessionToken.id)

    if (!session) {
      return {
        success: false,
      }
    }

    const hashedSecret = hashWithSha256(parsedSessionToken.secret)
    const isValid = secureCompareStrings(session.secretHash, hashedSecret)

    if (!isValid) {
      return {
        success: false,
      }
    }

    const user = await this.ctx.store.users.getById(session.userId)

    if (!user?.active) {
      return {
        success: false,
      }
    }

    const now = new Date()
    const sessionNeedsFreshLastVerifiedAtDate =
      now.getTime() - session.lastVerifiedAt.getTime() >=
      SESSION_INACTIVITY_CHECK_INTERVAL_SECONDS * 1000

    if (sessionNeedsFreshLastVerifiedAtDate) {
      await this.ctx.store.sessions.upsert({
        ...session,
        lastVerifiedAt: now,
      })
    }

    const validSession: ValidSession = {
      id: session.id,
      user: {
        id: user.id,
        role: user.roles,
        teacherId: await this.resolveTeacherIdByUserId(user.id),
      },
    }

    const sessionJWT = await this.createSessionJWT(validSession)

    return {
      session: validSession,
      sessionJWT,
      success: true,
    }
  }

  private async resolveTeacherIdByUserId(
    userId: User['id']
  ): Promise<Teacher['id'] | null> {
    const [teacher] = await this.ctx.store.teachers.getAll({
      userIds: [userId],
    })
    return teacher?.id ?? null
  }

  private async createSessionForUser(user: User): Promise<{
    sessionOutput: SessionOutput
    sessionToken: SessionToken
    sessionJWT: string
  }> {
    const sessionWithToken = await createSession()

    const teacherId = await this.resolveTeacherIdByUserId(user.id)

    const sessionJWT = await this.createSessionJWT({
      id: sessionWithToken.id,
      user: {
        id: user.id,
        role: user.roles,
        teacherId,
      },
    })

    await Promise.all([
      this.ctx.store.sessions.upsert({
        createdAt: sessionWithToken.createdAt,
        id: sessionWithToken.id,
        lastVerifiedAt: sessionWithToken.createdAt,
        secretHash: sessionWithToken.secretHash,
        userId: user.id,
      }),
      this.ctx.store.users.upsert({
        ...user,
        lastLoginAt: new Date(),
      }),
    ])

    return {
      sessionJWT,
      sessionOutput: {
        id: sessionWithToken.id,
        user: {
          id: user.id,
          name: user.name,
          roles: user.roles,
          teacherId,
        },
      },
      sessionToken: sessionWithToken.token,
    }
  }

  public async createWithPassword({
    username,
    password,
  }: {
    username: User['name']
    password: string
  }) {
    const user = await this.ctx.store.users.getByUserName(username)

    if (!user) {
      await this.audit('Failed login attempt for unknown username', {
        action: {
          result: {
            reason: {
              type: 'user-not-found',
              userName: username,
            },
            type: 'failure',
          },
          type: 'session.create',
          userId: null,
        },
        entityId: username,
        entityType: 'user',
      })
      throw new SystemError('Invalid username or password', 'BAD_REQUEST')
    }

    if (!user.active) {
      await this.audit('Failed login attempt for inactive user', {
        action: {
          result: {
            reason: {
              type: 'user-disabled',
            },
            type: 'failure',
          },
          type: 'session.create',
          userId: null,
        },
        entityId: user.id,
        entityType: 'user',
      })
      throw new SystemError('Invalid username or password', 'BAD_REQUEST')
    }

    const isValidPassword = await verifyPasswordHash(password, user.password)

    if (!isValidPassword) {
      await this.audit(`Failed login attempt for user ${user.name}`, {
        action: {
          result: {
            reason: {
              type: 'invalid-password',
            },
            type: 'failure',
          },
          type: 'session.create',
          userId: user.id,
        },
        entityId: user.id,
        entityType: 'user',
      })
      throw new SystemError('Invalid username or password', 'BAD_REQUEST')
    }

    const session = await this.ctx.store.transactions.start(async () => {
      const createdSession = await this.createSessionForUser(user)

      await this.audit(`User ${user.name} logged in`, {
        action: {
          result: {
            type: 'success',
          },
          type: 'session.create',
          userId: user.id,
        },
        actionUserId: user.id,
        entityId: user.id,
        entityType: 'user',
      })

      return createdSession
    })

    return session
  }

  public async createWithPasswordResetToken({
    nextPassword,
    token,
  }: {
    nextPassword: string
    token: string
  }) {
    const startDate = Date.now()
    const passwordResetTokenHash = hashWithSha256(token)

    const passwordResetToken =
      await this.ctx.store.passwordResetTokens.getByTokenHash(
        passwordResetTokenHash
      )

    const user = await this.ctx.store.users.getById(
      passwordResetToken?.userId || ('' as User['id'])
    )

    // prevent timing attacks by ensuring this function takes at least a certain amount of time to execute, even if the token is invalid and we return early
    const MIN_EXECUTION_TIME_MS = 400
    const elapsed = Date.now() - startDate
    if (elapsed < MIN_EXECUTION_TIME_MS) {
      await sleep(MIN_EXECUTION_TIME_MS - elapsed)
    }

    if (!passwordResetToken) {
      await this.audit('Password reset attempted with an unknown token', {
        action: {
          result: {
            reason: {
              type: 'password-reset-token-not-found',
            },
            type: 'failure',
          },
          type: 'session.create',
          userId: null,
        },
        entityId: null,
        entityType: null,
      })
      throw new SystemError('Invalid request', 'BAD_REQUEST')
    }

    if (!user) {
      await this.audit(
        `Password reset token referenced unknown user ${passwordResetToken.userId}`,
        {
          action: {
            result: {
              reason: {
                type: 'user-not-found',
                userName: '',
              },
              type: 'failure',
            },
            type: 'session.create',
            userId: passwordResetToken.userId,
          },
          entityId: passwordResetToken.userId,
          entityType: 'user',
        }
      )
      throw new SystemError('Invalid request', 'BAD_REQUEST')
    }

    if (!user.active) {
      await this.audit(
        `Password reset token referenced inactive user ${passwordResetToken.userId}`,
        {
          action: {
            result: {
              reason: {
                type: 'user-disabled',
              },
              type: 'failure',
            },
            type: 'session.create',
            userId: passwordResetToken.userId,
          },
          entityId: passwordResetToken.userId,
          entityType: 'user',
        }
      )
      throw new SystemError('Invalid request', 'BAD_REQUEST')
    }

    const isTokenExpired =
      Date.now() - passwordResetToken.createdAt.getTime() >=
      PASSWORD_RESET_TOKEN_MAX_AGE_SECONDS * 1000

    if (isTokenExpired) {
      await this.ctx.store.transactions.start(async () => {
        await this.ctx.store.passwordResetTokens.delete(passwordResetToken.id)

        await this.audit(
          `Password reset token for user ${user.name} was expired`,
          {
            action: {
              result: {
                reason: {
                  type: 'password-reset-token-expired',
                },
                type: 'failure',
              },
              type: 'session.create',
              userId: user.id,
            },
            entityId: user.id,
            entityType: 'user',
          }
        )
      })
      throw new SystemError('Invalid request', 'BAD_REQUEST')
    }

    const nextPasswordHash = await hashPassword(nextPassword)

    const session = await this.ctx.store.transactions.start(async () => {
      // delete all existing sessions for the user to ensure they are logged out from all devices
      const existingSessions = await this.ctx.store.sessions.getAll({
        userIds: [user.id],
      })

      await this.ctx.store.sessions.delete(existingSessions.map((s) => s.id))

      await this.ctx.store.users.upsert({
        ...user,
        password: nextPasswordHash,
        updatedAt: new Date(),
      })

      await this.audit(`User ${user.name} reset password`, {
        action: {
          result: {
            type: 'success',
          },
          type: 'user.reset-password',
          userId: user.id,
        },
        entityId: user.id,
        entityType: 'user',
      })

      // invalidate the token after use so it cannot be reused
      const passwordResetTokensOfUser =
        await this.ctx.store.passwordResetTokens.getAll({
          userIds: [user.id],
        })

      await this.ctx.store.passwordResetTokens.delete(
        passwordResetTokensOfUser.map((prt) => prt.id)
      )

      const createdSession = await this.createSessionForUser(user)

      await this.audit(`User ${user.name} logged in after resetting password`, {
        action: {
          result: {
            type: 'success',
          },
          type: 'session.create',
          userId: user.id,
        },
        actionUserId: user.id,
        entityId: user.id,
        entityType: 'user',
      })

      return createdSession
    })

    return session
  }

  public async delete(sessionId: Session['id']): Promise<void> {
    this.permissions.ensurePermission('sessionService', 'delete', {
      sessionId,
      userSessionId: this.getHttpSession()?.id || null,
    })

    const session = await this.ctx.store.sessions.getById(sessionId)

    if (!session) {
      throw new SystemError('Session not found', 'NOT_FOUND')
    }

    await this.deleteSession(session)
  }

  private async createSessionJWT(session: ValidSession): Promise<string> {
    const user = await this.ctx.store.users.getById(session.user.id)

    if (!user) {
      throw new SystemError('User not found for session', 'NOT_FOUND')
    }

    if (!user.active) {
      throw new SystemError('User is inactive for session', 'FORBIDDEN')
    }

    return await createSessionJWT({
      expiresInSeconds: JWT_SESSION_TOKEN_EXPIRATION_SECONDS,
      payload: {
        sessionId: session.id,
        user: {
          id: user.id,
          role: user.roles,
          teacherId: await this.resolveTeacherIdByUserId(user.id),
        },
      },
      secret: JWT_SECRET,
    })
  }

  public async validateSessionJWT(
    sessionJWT: string
  ): Promise<ValidSession | null> {
    const hasValidFormat = z.jwt({ alg: 'HS256' }).safeParse(sessionJWT)

    if (!hasValidFormat.success) {
      return null
    }

    const session = await validateSessionJWT(hasValidFormat.data, JWT_SECRET)

    if (!session) {
      return null
    }

    return {
      id: session.sessionId,
      user: {
        id: session.user.id,
        role: session.user.role,
        teacherId: session.user.teacherId,
      },
    }
  }

  public async getMySession(): Promise<SessionOutput | null> {
    const sessionId = await this.getHttpSession()?.id

    if (!sessionId) {
      return null
    }

    const session = await this.getSession(sessionId)

    if (!session) {
      return null
    }

    const user = await this.ctx.store.users.getById(session.userId)

    if (!user?.active) {
      return null
    }

    const teacherId = await this.resolveTeacherIdByUserId(user.id)

    return {
      id: session.id,
      user: {
        id: user.id,
        name: user.name,
        roles: user.roles,
        teacherId,
      },
    }
  }
}
