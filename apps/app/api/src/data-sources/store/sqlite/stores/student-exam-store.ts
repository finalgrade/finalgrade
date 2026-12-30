import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentExamStore } from '#api/library/context/stores.js'
import { GraduationTypeSchema } from '#api/library/entites/student-exam/graduation-type.js'
import type { StudentExam } from '#api/library/entites/student-exam/student-exam.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentExam,
  StudentExamDataSchema,
} from '../schema/timebased/student-exams.js'

const mapRow = (row: SqliteStudentExam): StudentExam => {
  const data = StudentExamDataSchema.fromStore(row.data)
  return {
    attempt: row.attempt,
    createdAt: new Date(row.createdAt),
    graduationType: GraduationTypeSchema.parse(row.graduationType),
    id: row.id as StudentExam['id'],
    semesterId: row.semesterId as StudentExam['semesterId'],
    studentId: row.studentId as StudentExam['studentId'],
    updatedAt: new Date(row.updatedAt),
  }
}

export const createStudentExamStore = (
  db: KyselyDbConnection
): StudentExamStore => ({
  getAll: async (opts) => {
    let query = db.selectFrom('student_exams').selectAll()
    if (opts?.ids !== undefined) {
      query = query.where('id', 'in', opts.ids)
    }
    if (opts?.semesterIds !== undefined) {
      query = query.where('semesterId', 'in', opts.semesterIds)
    }
    if (opts?.studentIds !== undefined) {
      query = query.where('studentId', 'in', opts.studentIds)
    }
    return (await query.execute()).map(mapRow)
  },
  upsert: async (input) => {
    const rows = await runBatchesInSequence(ensureArray(input), (batch) =>
      db
        .insertInto('student_exams')
        .values(
          batch.map((exam) => ({
            attempt: exam.attempt,
            createdAt: exam.createdAt.getTime(),
            data: StudentExamDataSchema.toStore({}),
            graduationType: exam.graduationType,
            id: exam.id,
            semesterId: exam.semesterId,
            studentId: exam.studentId,
            updatedAt: exam.updatedAt.getTime(),
          }))
        )
        .onConflict((oc) =>
          oc.column('id').doUpdateSet({
            attempt: (eb) => eb.ref('excluded.attempt'),
            data: (eb) => eb.ref('excluded.data'),
            graduationType: (eb) => eb.ref('excluded.graduationType'),
            semesterId: (eb) => eb.ref('excluded.semesterId'),
            studentId: (eb) => eb.ref('excluded.studentId'),
            updatedAt: (eb) => eb.ref('excluded.updatedAt'),
          })
        )
        .returningAll()
        .execute()
    )
    return rows.map(mapRow)
  },
})
