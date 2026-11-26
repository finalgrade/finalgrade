import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { BackupStore } from '#priv-helper/library/context/stores.js'
import type { Backup } from '#priv-helper/library/entites/backup/backup.js'
import { BackupIdSchema } from '#priv-helper/library/entites/backup/backup-id.js'
import { TenantIdSchema } from '#priv-helper/library/entites/tenant/tenant.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import { BackupDataSchema, type SqliteBackup } from '../schema/backups.js'

export const mapBackupSqliteData = (row: SqliteBackup): Backup => {
  const data = BackupDataSchema.fromStore(row.data)

  return {
    appVersion: data.appVersion,
    createdAt: new Date(row.createdAt),
    encryptedWith: data.encryptedWith,
    id: BackupIdSchema.parse(row.id),
    keyId: data.keyId,
    tenantId: TenantIdSchema.parse(row.tenantId),
  }
}

export const createBackupStore = (db: KyselyDbConnection) => {
  const backupStore: BackupStore = {
    create: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        await db
          .insertInto('backups')
          .values(
            batch.map((s) => ({
              createdAt: (s.createdAt ?? new Date()).getTime(),
              data: BackupDataSchema.toStore({
                appVersion: s.appVersion,
                encryptedWith: s.encryptedWith,
                keyId: s.keyId,
              }),
              id: s.id,
              tenantId: s.tenantId,
            }))
          )
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({
              data: (eb) => eb.ref('excluded.data'),
              tenantId: (eb) => eb.ref('excluded.tenantId'),
            })
          )
          .execute()
      })
      const ids = list.map((s) => s.id)
      const rows = await db
        .selectFrom('backups')
        .selectAll()
        .where('id', 'in', ids)
        .execute()
      return rows.map(mapBackupSqliteData)
    },
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db.deleteFrom('backups').where('id', 'in', batch).execute()
      })
    },
    getAll: async (opts) => {
      let query = await db.selectFrom('backups')

      if (opts?.tenantId) {
        query = query.where('tenantId', '=', opts.tenantId)
      }

      if (opts?.createdAtDay) {
        const startOfDay = new Date(opts.createdAtDay)
        startOfDay.setHours(0, 0, 0, 0)
        const endOfDay = new Date(startOfDay)
        endOfDay.setDate(endOfDay.getDate() + 1)

        query = query.where('createdAt', '>=', startOfDay.getTime())
        query = query.where('createdAt', '<', endOfDay.getTime())
      }

      const rows = await query.selectAll().execute()
      return rows.map(mapBackupSqliteData)
    },
    getById: async (input) => {
      const query = db.selectFrom('backups').selectAll().where('id', '=', input)

      const row = await query.executeTakeFirst()
      return row ? mapBackupSqliteData(row) : null
    },
  }
  return backupStore
}
