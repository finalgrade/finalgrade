import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { UserStore } from '#api/library/context/stores.js'
import type { User } from '#api/library/entites/user/user.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import { type SqliteUser, UserDataSchema } from '../schema/evergreen/users.js'

const mapUserSqliteData = (row: SqliteUser): User => {
  const data = UserDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    active: data.active,
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    email: row.email,
    id: row.id as User['id'],
    lastLoginAt: data.lastLoginAt ? new Date(data.lastLoginAt) : null,
    name: row.name,
    password: row.password,
    roles: data.roles,
    updatedAt,
  }
}

export const createUserStore = (db: KyselyDbConnection) => {
  const userStore: UserStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('users')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('users').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapUserSqliteData)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('users').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapUserSqliteData(row) : null
    },
    getByUserName: async (username) => {
      const query = db
        .selectFrom('users')
        .selectAll()
        .where('name', '=', username)
        .where('deletedAt', 'is', null)

      const row = await query.executeTakeFirst()
      return row ? mapUserSqliteData(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('users')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('users')
            .values(
              batch.map((u) => ({
                createdAt: u.createdAt.getTime?.() ?? Date.now(),
                data: UserDataSchema.toStore({
                  active: u.active,
                  lastLoginAt: u.lastLoginAt
                    ? u.lastLoginAt.toISOString()
                    : null,
                  roles: u.roles,
                }),
                deletedAt: u.deletedAt ? new Date(u.deletedAt).getTime() : null,
                email: u.email,
                id: u.id,
                name: u.name,
                password: u.password,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                email: (eb) => eb.ref('excluded.email'),
                name: (eb) => eb.ref('excluded.name'),
                password: (eb) => eb.ref('excluded.password'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapUserSqliteData)
    },
  }
  return userStore
}
