import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentExamComponentStore } from '#api/library/context/stores.js'
import type { StudentExamComponent } from '#api/library/entites/student-exam-component/student-exam-component.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentExamComponent,
  StudentExamComponentDataSchema,
} from '../schema/timebased/student-exam-components.js'

const mapRow = (row: SqliteStudentExamComponent): StudentExamComponent => {
  const data = StudentExamComponentDataSchema.fromStore(row.data)
  return {
    createdAt: new Date(row.createdAt),
    date: data.date,
    examSubjectId: row.examSubjectId as StudentExamComponent['examSubjectId'],
    grade: data.grade,
    id: row.id as StudentExamComponent['id'],
    type: data.type,
    updatedAt: new Date(row.updatedAt),
  }
}

export const createStudentExamComponentStore = (
  db: KyselyDbConnection
): StudentExamComponentStore => ({
  delete: async (input) => {
    await runBatchesInSequence(ensureArray(input), async (batch) => {
      await db
        .deleteFrom('student_exam_components')
        .where('id', 'in', batch)
        .execute()
    })
  },
  getAll: async (opts) => {
    let query = db.selectFrom('student_exam_components').selectAll()
    if (opts?.ids !== undefined) {
      query = query.where('id', 'in', opts.ids)
    }
    if (opts?.examSubjectIds !== undefined) {
      query = query.where('examSubjectId', 'in', opts.examSubjectIds)
    }
    return (await query.orderBy('createdAt').orderBy('id').execute()).map(
      mapRow
    )
  },
  upsert: async (input) => {
    const rows = await runBatchesInSequence(ensureArray(input), (batch) =>
      db
        .insertInto('student_exam_components')
        .values(
          batch.map((component) => ({
            createdAt: component.createdAt.getTime(),
            data: StudentExamComponentDataSchema.toStore({
              date: component.date,
              grade: component.grade,
              type: component.type,
            }),
            examSubjectId: component.examSubjectId,
            id: component.id,
            updatedAt: component.updatedAt.getTime(),
          }))
        )
        .onConflict((oc) =>
          oc.column('id').doUpdateSet({
            data: (eb) => eb.ref('excluded.data'),
            examSubjectId: (eb) => eb.ref('excluded.examSubjectId'),
            updatedAt: (eb) => eb.ref('excluded.updatedAt'),
          })
        )
        .returningAll()
        .execute()
    )
    return rows.map(mapRow)
  },
})
