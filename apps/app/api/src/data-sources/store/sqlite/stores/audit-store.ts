import type { Insertable, Selectable } from 'kysely'
import type { AuditStore } from '#api/library/context/stores.js'
import type { Audit } from '#api/library/entites/audit/audit.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import { AuditDataSchema, type SqliteAudit } from '../schema/timebased/audit.js'

const mapAuditSqliteData = (row: Selectable<SqliteAudit>): Audit => {
  const data = AuditDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  return {
    action: data.action,
    actionUserId: row.actionUserId as Audit['actionUserId'],
    createdAt,
    entityId: row.entityId,
    entityType: row.entityType as Audit['entityType'],
    entrypoint: data.entrypoint,
    id: row.id as unknown as number,
    ipAddressHash: data.ipAddressHash,
    layer: data.layer,
    userAgentHash: data.userAgentHash,
  }
}

export const createAuditStore = (db: KyselyDbConnection) => {
  const auditStore: AuditStore = {
    create: async (input) => {
      const row = {
        actionType: input.action.type,
        actionUserId: input.actionUserId,
        createdAt: Date.now(),
        data: AuditDataSchema.toStore({
          action: input.action,
          entrypoint: input.entrypoint,
          ipAddressHash: input.ipAddressHash ?? '',
          layer: input.layer,
          userAgentHash: input.userAgentHash ?? '',
        }),
        entityId: input.entityId,
        entityType: input.entityType,
        id: undefined as any,
      }

      const insertableRow = {
        ...row,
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
