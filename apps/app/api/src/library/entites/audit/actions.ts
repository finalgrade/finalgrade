import { NameSchema } from '@repo/utils'
import z from 'zod'
import { SnapshotIdSchema } from '../snapshot/snapshot.js'
import { UserIdSchema } from '../user/user.js'
import { UserRoleArraySchema } from '../user/user-roles.js'

const UserCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
  ]),
  type: z.literal('user.create'),
  userId: UserIdSchema,
})

const UserDeleteAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('user-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('user.delete'),
  userId: UserIdSchema,
})

const UserChangePasswordAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('invalid-password'),
        }),
        z.object({
          type: z.literal('user-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('user.change-password'),
  userId: UserIdSchema,
})

const UserResetPasswordAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('user-not-found'),
          userName: NameSchema,
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('user.reset-password'),
  userId: UserIdSchema,
})

const UserChangeUserRoleAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      after: UserRoleArraySchema,
      before: UserRoleArraySchema,
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('user-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('user.change-role'),
  userId: UserIdSchema,
})

const SessionCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('invalid-password'),
        }),
        z.object({
          type: z.literal('user-not-found'),
          userName: NameSchema,
        }),
        z.object({
          type: z.literal('user-disabled'),
        }),
        z.object({
          type: z.literal('password-reset-token-expired'),
        }),
        z.object({
          type: z.literal('password-reset-token-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('session.create'),
  userId: UserIdSchema.nullable(),
})

const BackupCreateAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('backup-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('backup.create'),
})

const BackupRemoteUploadAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('upload-failed'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('backup.remote-upload'),
})

const SnapshotRestoreAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      snapshotId: SnapshotIdSchema,
      type: z.literal('success'),
    }),
    z.object({
      reason: z.discriminatedUnion('type', [
        z.object({
          type: z.literal('restore-failed'),
        }),
        z.object({
          type: z.literal('snapshot-backup-file-not-found'),
        }),
        z.object({
          type: z.literal('snapshot-not-found'),
        }),
      ]),
      type: z.literal('failure'),
    }),
  ]),
  type: z.literal('snapshot.restore'),
})

const ServerStartAction = z.object({
  result: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('success'),
    }),
  ]),
  type: z.literal('server.start'),
})

const InvalidAuditActionSchema = z.object({
  raw: z.unknown().optional(),
  type: z.literal('invalid-audit-action'),
})

export const AuditActionSchema = z
  .discriminatedUnion('type', [
    UserChangePasswordAction,
    UserCreateAction,
    UserDeleteAction,
    UserChangeUserRoleAction,
    BackupCreateAction,
    BackupRemoteUploadAction,
    UserResetPasswordAction,
    SessionCreateAction,
    ServerStartAction,
    InvalidAuditActionSchema,
    SnapshotRestoreAction,
  ])
  .catch(
    (d) =>
      ({
        raw: d.value,
        type: 'invalid-audit-action',
      }) as const
  )

export type AuditAction = z.infer<typeof AuditActionSchema>

export const AnyAuditActionSchema = z.looseObject({
  type: z.string(),
})

export type AnyAuditAction = z.infer<typeof AnyAuditActionSchema>
