import { ensureArray, runBatchesInSequence, SlugSchema } from '@repo/utils'
import type { TenantStore } from '#priv-helper/library/context/stores.js'
import {
  type Tenant,
  TenantIdSchema,
} from '#priv-helper/library/entites/tenant/tenant.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import { type SqliteTenant, TenantDataSchema } from '../schema/tenants.js'

export const mapTenantSqliteData = (row: SqliteTenant): Tenant => {
  const data = TenantDataSchema.fromStore(row.data)

  return {
    appVersion: data.appVersion,
    createdAt: new Date(row.createdAt),
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    desiredState: data.desiredState,
    displayName: data.displayName,
    id: TenantIdSchema.parse(row.id),
    port: data.port,
    proxyServerSecret: data.proxyServerSecret,
    schoolId: data.schoolId as Tenant['schoolId'],
    slug: SlugSchema.parse(row.slug),
    state: data.state,
    updatedAt: new Date(row.updatedAt),
  }
}

export const createTenantStore = (db: KyselyDbConnection) => {
  const tenantStore: TenantStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('tenants')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = await db.selectFrom('tenants')

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.selectAll().execute()
      return rows.map(mapTenantSqliteData)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('tenants').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapTenantSqliteData(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        const ids = ensureArray(batch)
        await db.deleteFrom('tenants').where('id', 'in', ids).execute()
      })
    },
    upsert: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        await db
          .insertInto('tenants')
          .values(
            batch.map((s) => ({
              createdAt: (s.createdAt ?? new Date()).getTime(),
              data: TenantDataSchema.toStore({
                appVersion: s.appVersion,
                desiredState: s.desiredState,
                displayName: s.displayName,
                port: s.port,
                proxyServerSecret: s.proxyServerSecret,
                schoolId: s.schoolId,
                state: s.state,
              }),
              deletedAt: s.deletedAt?.getTime() ?? null,
              id: s.id,
              slug: s.slug,
              updatedAt: (s.updatedAt ?? new Date()).getTime(),
            }))
          )
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({
              data: (eb) => eb.ref('excluded.data'),
              deletedAt: (eb) => eb.ref('excluded.deletedAt'),
              updatedAt: (eb) => eb.ref('excluded.updatedAt'),
            })
          )
          .execute()
      })
      const ids = list.map((s) => s.id)
      const rows = await db
        .selectFrom('tenants')
        .selectAll()
        .where('id', 'in', ids)
        .execute()
      return rows.map(mapTenantSqliteData)
    },
  }
  return tenantStore
}
