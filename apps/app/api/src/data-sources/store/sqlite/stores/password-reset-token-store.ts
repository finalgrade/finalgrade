import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { PasswordResetTokenStore } from '#api/library/context/stores.js'
import type { PasswordResetToken } from '#api/library/entites/password-reset-token/password-reset-token.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  PasswordResetTokenDataSchema,
  type SqlitePasswordResetToken,
} from '../schema/evergreen/password-reset-tokens.js'

const mapRow = (row: SqlitePasswordResetToken): PasswordResetToken => ({
  createdAt: new Date(row.createdAt),
  id: row.id,
  tokenHash: row.tokenHash,
  userId: row.userId as PasswordResetToken['userId'],
})

export const createPasswordResetTokenStore = (db: KyselyDbConnection) => {
  const passwordResetTokenStore: PasswordResetTokenStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('password_reset_tokens')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('password_reset_tokens').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (opts?.userIds !== undefined) {
        query = query.where('userId', 'in', opts.userIds)
      }
      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getByTokenHash: async (tokenHash) => {
      const row = await db
        .selectFrom('password_reset_tokens')
        .selectAll()
        .where('tokenHash', '=', tokenHash)
        .executeTakeFirst()
      return row ? mapRow(row) : null
    },
    insert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('password_reset_tokens')
            .values(
              batch.map((t) => ({
                createdAt: new Date(t.createdAt ?? Date.now()).getTime(),
                data: PasswordResetTokenDataSchema.toStore({}),
                tokenHash: t.tokenHash,
                updatedAt: Date.now(),
                userId: t.userId,
              }))
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapRow)
    },
  }
  return passwordResetTokenStore
}
