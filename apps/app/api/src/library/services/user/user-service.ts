import { arrayIsSame, asyncMap, SystemError } from '@repo/utils'
import { generateSecureRandomString, hashWithSha256 } from '@repo/utils/node'
import { Cost } from '#api/library/auth/decorators.js'
import { cleanUser } from '#api/library/cleaner/user.js'
import type { User } from '#api/library/entites/user/user.js'
import type {
  UpdatePasswordInput,
  UpsertUserInput,
} from '#api/library/services/user/inputs/user-input.js'
import type { UserOutput } from '#api/library/services/user/outputs/user.js'
import { Service } from '../service.js'
import { hashPassword } from './helper.js'
import { passwordValidator } from './password-validator.js'

export class UserService extends Service {
  public async getRawUserById(userId: User['id']): Promise<User | null> {
    const user = await this.ctx.store.users.getById(userId)
    return user || null
  }

  public async list(): Promise<UserOutput[]> {
    const users = await this.ctx.store.users.getAll()

    return users.map((user) => ({
      active: user.active,
      createdAt: user.createdAt.toISOString(),
      id: user.id,
      lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
      name: user.name,
      roles: user.roles,
      updatedAt: user.updatedAt.toISOString(),
    }))
  }

  public async upsert(inputs: UpsertUserInput[]): Promise<User['id'][]> {
    const users = await this.ctx.store.users.getAll({
      ids: inputs.map((input) => input.id),
    })

    const now = new Date()

    const sessionUser = this.getSessionUser()

    const upsertedUsers = await this.ctx.store.transactions.start(async () => {
      return this.ctx.store.users.upsert(
        await asyncMap(inputs, async (_input) => {
          const existing = users.find((u) => u.id === _input.id)

          const existingPassword = existing
            ? existing.password
            : await hashPassword(generateSecureRandomString())

          const password = _input.password
            ? await hashPassword(passwordValidator.ensureValid(_input.password))
            : existingPassword

          const nextUser = cleanUser({
            active: _input.active,
            createdAt: existing?.createdAt ?? now,
            deletedAt: null,
            email: null,
            id: existing?.id ?? _input.id,
            lastLoginAt: existing?.lastLoginAt ?? null,
            name: _input.name,
            password,
            roles: _input.roles,
            updatedAt: now,
          })

          const isChangingActiveStatus =
            existing && nextUser.active !== existing.active

          if (
            isChangingActiveStatus &&
            sessionUser &&
            existing?.id === sessionUser?.id
          ) {
            throw new SystemError(
              'You cannot change your own active status',
              'BAD_REQUEST'
            )
          }

          const isChangingRole =
            existing && arrayIsSame(existing.roles, nextUser.roles) === false

          const isChangingOwnAdminRole =
            isChangingRole &&
            sessionUser &&
            existing.id === sessionUser?.id &&
            existing.roles.includes('ADMIN') &&
            !nextUser.roles.includes('ADMIN')

          if (isChangingOwnAdminRole) {
            throw new SystemError(
              'You cannot remove your own admin role',
              'BAD_REQUEST'
            )
          }

          if (!existing) {
            await this.audit(`User ${nextUser.name} created`, {
              action: {
                result: {
                  type: 'success',
                },
                type: 'user.create',
                userId: nextUser.id,
              },
              entityId: nextUser.id,
              entityType: 'user',
            })
          } else if (isChangingRole) {
            const beforeRoles = existing?.roles ?? []
            const afterRoles = _input.roles

            const message = `User ${nextUser.name} changed their roles from [${beforeRoles.join(', ')}] to [${afterRoles.join(', ')}]`

            await this.audit(message, {
              action: {
                result: {
                  after: afterRoles,
                  before: beforeRoles,
                  type: 'success',
                },
                type: 'user.change-role',
                userId: nextUser.id,
              },
              entityId: nextUser.id,
              entityType: 'user',
            })
          }

          return nextUser
        })
      )
    })

    return upsertedUsers.map((user) => user.id)
  }

  public async delete(userIds: User['id'][]): Promise<User['id'][]> {
    const currentUser = this.getSessionUser()

    const deletableUserIds = userIds.filter((id) => id !== currentUser?.id)

    const existingUsers = await this.ctx.store.users.getAll({
      ids: deletableUserIds,
    })

    const existingUserIds = existingUsers.map((user) => user.id)
    const notFoundUserIds = deletableUserIds.filter(
      (id) => !existingUserIds.includes(id)
    )

    await this.ctx.store.transactions.start(async () => {
      if (existingUserIds.length > 0) {
        await this.ctx.store.users.delete(existingUserIds)
      }

      await Promise.all(
        existingUsers.map((user) =>
          this.audit(`User ${user.name} was deleted`, {
            action: {
              result: {
                type: 'success',
              },
              type: 'user.delete',
              userId: user.id,
            },
            entityId: user.id,
            entityType: 'user',
          })
        )
      )
    })

    await Promise.all(
      notFoundUserIds.map((userId) =>
        this.audit(`Attempted to delete user ${userId}, but it was not found`, {
          action: {
            result: {
              reason: {
                type: 'user-not-found',
              },
              type: 'failure',
            },
            type: 'user.delete',
            userId,
          },
          entityId: userId,
          entityType: 'user',
        })
      )
    )

    return deletableUserIds
  }

  @Cost('HIGH')
  public async updatePassword(input: UpdatePasswordInput): Promise<boolean> {
    const sessionUser = this.getSessionUser()?.id

    this.permissions.ensurePermission(
      'userService',
      'updatePassword',
      sessionUser
    )

    const user = await this.ctx.store.users.getById(input.userId)

    if (!user) {
      await this.audit('Attempted to change password for unknown user', {
        action: {
          result: {
            reason: {
              type: 'user-not-found',
            },
            type: 'failure',
          },
          type: 'user.change-password',
          userId: input.userId,
        },
        entityId: input.userId,
        entityType: 'user',
      })
      throw new SystemError('User not found', 'NOT_FOUND')
    }

    let validatedPassword: string

    try {
      validatedPassword = passwordValidator.ensureValid(input.newPassword)
    } catch (error) {
      await this.audit(
        `User ${user.name} tried to change their password to an invalid one`,
        {
          action: {
            result: {
              reason: {
                type: 'invalid-password',
              },
              type: 'failure',
            },
            type: 'user.change-password',
            userId: user.id,
          },
          entityId: user.id,
          entityType: 'user',
        }
      )
      throw new SystemError('Invalid password', 'BAD_REQUEST', { cause: error })
    }

    const userSessions = await this.ctx.store.sessions.getAll({
      userIds: [user.id],
    })

    await this.ctx.store.transactions.start(async () => {
      await this.ctx.store.users.upsert({
        ...user,
        password: await hashPassword(validatedPassword),
        updatedAt: new Date(),
      })

      await this.audit(`User ${user.name} changed their password`, {
        action: {
          result: {
            type: 'success',
          },
          type: 'user.change-password',
          userId: user.id,
        },
        entityId: user.id,
        entityType: 'user',
      })

      // invalidate all sessions of the user after password change
      await this.ctx.store.sessions.delete(userSessions.map((s) => s.id))
    })

    return true
  }

  public async resetPassword(userId: User['id']): Promise<string> {
    const user = await this.ctx.store.users.getById(userId)

    if (!user) {
      await this.audit(
        `Attempted to reset password for unknown user ${userId}`,
        {
          action: {
            result: {
              reason: {
                type: 'user-not-found',
                userName: '',
              },
              type: 'failure',
            },
            type: 'user.reset-password',
            userId,
          },
          entityId: userId,
          entityType: 'user',
        }
      )
      throw new SystemError('User not found', 'NOT_FOUND')
    }

    const token = generateSecureRandomString()
    const tokenHash = hashWithSha256(token)
    const now = new Date()

    await this.ctx.store.transactions.start(async () => {
      await this.ctx.store.passwordResetTokens.insert({
        createdAt: now,
        tokenHash,
        userId: user.id,
      })

      await this.audit(`Password reset requested for user ${user.name}`, {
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
    })

    return token
  }
}
