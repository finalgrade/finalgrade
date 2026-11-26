import type { Insertable, Selectable } from 'kysely'
import type { AuditStore } from '#priv-helper/library/context/stores.js'
import type { Audit } from '#priv-helper/library/entites/audit/audit.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import { AuditDataSchema, type SqliteAudit } from '../schema/audit.js'

const mapAuditSqliteData = (row: Selectable<SqliteAudit>): Audit => {
  const data = AuditDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  return {
    action: data.action,
    createdAt,
    entityId: row.entityId,
    entityType: row.entityType as Audit['entityType'],
    entrypoint: data.entrypoint,
    id: row.id as unknown as number,
  }
}

export const createAuditStore = (db: KyselyDbConnection) => {
  const auditStore: AuditStore = {
    create: async (input) => {
      const insertableRow = {
        actionType: input.action.type,
        createdAt: Date.now(),
        data: AuditDataSchema.toStore({
          action: input.action,
          entrypoint: input.entrypoint,
        }),
        entityId: input.entityId,
        entityType: input.entityType,
        id: undefined as any,
      } as Insertable<SqliteAudit>

      const [insertedRow] = await db
        .insertInto('audits')
        .values(insertableRow)
        .returningAll()
        .execute()

      return mapAuditSqliteData(insertedRow)
    },
    deleteAfter: async (input) => {
      const delterAfterDate = input.date.getTime()
      await db
        .deleteFrom('audits')
        .where('audits.actionType', 'in', input.actionTypes)
        .where('createdAt', '<', delterAfterDate)
        .execute()
    },
    getAll: async (opts) => {
      const query = db
        .selectFrom('audits')
        .offset(opts.offset)
        .limit(opts.limit)
        .orderBy('createdAt', 'desc')
        .selectAll()

      const rows = await query.execute()
      return rows.map(mapAuditSqliteData)
    },
  }
  return auditStore
}
