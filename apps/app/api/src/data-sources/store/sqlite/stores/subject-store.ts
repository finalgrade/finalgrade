import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { SubjectStore } from '#api/library/context/stores.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteSubject,
  SubjectDataSchema,
} from '../schema/evergreen/subjects.js'

const mapRow = (row: SqliteSubject): Subject => {
  const data = SubjectDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    curriculumItemId: row.curriculumItemId as Subject['curriculumItemId'],
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    displayName: row.displayName,
    id: row.id as Subject['id'],
    updatedAt,
  }
}

export const createSubjectStore = (db: KyselyDbConnection) => {
  const subjectStore: SubjectStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('subjects')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('subjects').selectAll()
      if (opts?.curriculumItemId !== undefined) {
        query = query.where('curriculumItemId', '=', opts.curriculumItemId)
      }
      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('subjects').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapRow(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('subjects')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('subjects')
            .values(
              batch.map((s) => ({
                createdAt: (s.createdAt ?? new Date()).getTime(),
                curriculumItemId: s.curriculumItemId,
                data: SubjectDataSchema.toStore({}),
                deletedAt: s.deletedAt ? new Date(s.deletedAt).getTime() : null,
                displayName: s.displayName,
                id: s.id,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                curriculumItemId: (eb) => eb.ref('excluded.curriculumItemId'),
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                displayName: (eb) => eb.ref('excluded.displayName'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapRow)
    },
  }
  return subjectStore
}
