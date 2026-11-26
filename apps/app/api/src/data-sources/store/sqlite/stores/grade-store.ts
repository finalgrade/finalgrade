import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { GradeStore } from '#api/library/context/stores.js'
import type { Grade } from '#api/library/entites/grade/grade.js'
import { createGradeId } from '#api/library/entites/grade/grade-id.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  GradeDataSchema,
  type SqliteGrade,
} from '../schema/timebased/grades.js'

export const mapGradeSqliteData = (row: SqliteGrade): Grade => {
  const data = GradeDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    assessmentId: row.assessmentId as Grade['assessmentId'],
    createdAt,
    id: createGradeId({
      assessmentId: row.assessmentId as Grade['assessmentId'],
      studentId: row.studentId as Grade['studentId'],
    }),
    studentId: row.studentId as Grade['studentId'],
    suffix: data.suffix,
    type: data.type,
    updatedAt,
    value: row.value,
  }
}

export const createGradeStore = (db: KyselyDbConnection) => {
  const gradeStore: GradeStore = {
    delete: async (input) => {
      const items = ensureArray(input)
      await runBatchesInSequence(items, async (batch) => {
        const rows = ensureArray(batch)
        await db
          .deleteFrom('grades')
          .where((eb) =>
            eb.or(
              rows.map(({ assessmentId, studentId }) =>
                eb.and([
                  eb('assessmentId', '=', assessmentId),
                  eb('studentId', '=', studentId),
                ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('grades').selectAll()
      if (opts?.studentIds !== undefined) {
        query = query.where('studentId', 'in', opts.studentIds)
      }
      if (opts?.assessmentIds !== undefined) {
        query = query.where('assessmentId', 'in', opts.assessmentIds)
      }
      const rows = await query.execute()
      return rows.map(mapGradeSqliteData)
    },
    upsert: async (inputs) => {
      const rows = await runBatchesInSequence(
        ensureArray(inputs),
        async (batch) => {
          return db
            .insertInto('grades')
            .values(
              batch.map((g) => ({
                assessmentId: g.assessmentId,
                createdAt: (g.createdAt ?? new Date()).getTime(),
                data: GradeDataSchema.toStore({
                  suffix: g.suffix,
                  type: g.type,
                }),
                studentId: g.studentId,
                updatedAt: Date.now(),
                value: g.value,
              }))
            )
            .onConflict((oc) =>
              oc.columns(['assessmentId', 'studentId']).doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                value: (eb) => eb.ref('excluded.value'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return rows.map(mapGradeSqliteData)
    },
  }
  return gradeStore
}
