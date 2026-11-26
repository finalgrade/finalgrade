import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { SessionStore } from '#api/library/context/stores.js'
import type { Session } from '#api/library/entites/session/session.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  SessionDataSchema,
  type SqliteSession,
} from '../schema/evergreen/sessions.js'

export const mapSessionSqliteData = (row: SqliteSession): Session => {
  const data = SessionDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  return {
    createdAt,
    id: row.id as Session['id'],
    lastVerifiedAt: new Date(data.lastVerifiedAt as string),
    secretHash: data.secretHash,
    userId: row.userId as Session['userId'],
  }
}

export const createSessionStore = (db: KyselyDbConnection) => {
  const sessionStore: SessionStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('sessions')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('sessions').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (opts?.userIds !== undefined) {
        query = query.where('userId', 'in', opts.userIds)
      }
      const rows = await query.execute()
      return rows.map(mapSessionSqliteData)
    },
    getById: async (id) => {
      const row = await db
        .selectFrom('sessions')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()

      if (!row) {
        return null
      }

      return mapSessionSqliteData(row)
    },
    upsert: async (inputs) => {
      const rows = await runBatchesInSequence(
        ensureArray(inputs),
        async (batch) => {
          return db
            .insertInto('sessions')
            .values(
              batch.map((g) => ({
                createdAt: (g.createdAt ?? new Date()).getTime(),
                data: SessionDataSchema.toStore({
                  lastVerifiedAt: g.lastVerifiedAt?.toISOString() ?? '',
                  secretHash: g.secretHash,
                }),
                id: g.id,
                updatedAt: Date.now(),
                userId: g.userId,
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                userId: (eb) => eb.ref('excluded.userId'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapSessionSqliteData)
    },
  }
  return sessionStore
}
