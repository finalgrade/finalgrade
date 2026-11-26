import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TeacherStore } from '#api/library/context/stores.js'
import type { Teacher } from '#api/library/entites/teacher/teacher.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTeacher,
  TeacherDataSchema,
} from '../schema/evergreen/teachers.js'

export const mapTeacherSqliteData = (row: SqliteTeacher): Teacher => {
  const data = TeacherDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    academicTitle: data.academicTitle,
    alias: data.alias,
    createdAt,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    firstName: row.firstName,
    id: row.id as Teacher['id'],
    lastName: row.lastName,
    salutation: data.salutation,
    subjectIds: data.subjectIds,
    updatedAt,
    userId: (row.userId as Teacher['userId']) ?? null,
  }
}

export const createTeacherStore = (db: KyselyDbConnection) => {
  const teacherStore: TeacherStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('teachers')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('teachers').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }

      if (opts?.userIds !== undefined) {
        query = query.where('userId', 'in', opts.userIds)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapTeacherSqliteData)
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('teachers').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapTeacherSqliteData(row) : null
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('teachers')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('teachers')
            .values(
              batch.map((t) => ({
                createdAt: (t.createdAt ?? new Date()).getTime(),
                data: TeacherDataSchema.toStore({
                  academicTitle: t.academicTitle,
                  alias: t.alias,
                  salutation: t.salutation,
                  subjectIds: t.subjectIds,
                }),
                deletedAt: t.deletedAt ? new Date(t.deletedAt).getTime() : null,
                firstName: t.firstName,
                id: t.id,
                lastName: t.lastName,
                updatedAt: Date.now(),
                userId: t.userId ?? null,
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                deletedAt: (eb) => eb.ref('excluded.deletedAt'),
                firstName: (eb) => eb.ref('excluded.firstName'),
                lastName: (eb) => eb.ref('excluded.lastName'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                userId: (eb) => eb.ref('excluded.userId'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapTeacherSqliteData)
    },
  }
  return teacherStore
}
