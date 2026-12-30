import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentExamSubjectStore } from '#api/library/context/stores.js'
import type { StudentExamSubject } from '#api/library/entites/student-exam-subject/student-exam-subject.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentExamSubject,
  StudentExamSubjectDataSchema,
} from '../schema/timebased/student-exam-subjects.js'

const mapRow = (row: SqliteStudentExamSubject): StudentExamSubject => {
  const data = StudentExamSubjectDataSchema.fromStore(row.data)
  const examId = row.examId as StudentExamSubject['examId']
  const subjectId = row.subjectId as StudentExamSubject['subjectId']
  return {
    createdAt: new Date(row.createdAt),
    examId,
    finalGrade: data.finalGrade,
    id: row.id as StudentExamSubject['id'],
    subjectId,
    updatedAt: new Date(row.updatedAt),
    yearlyGrade: data.yearlyGrade,
  }
}

export const createStudentExamSubjectStore = (
  db: KyselyDbConnection
): StudentExamSubjectStore => ({
  delete: async (input) => {
    await runBatchesInSequence(ensureArray(input), async (batch) => {
      await db
        .deleteFrom('student_exam_subjects')
        .where('id', 'in', batch)
        .execute()
    })
  },
  getAll: async (opts) => {
    let query = db.selectFrom('student_exam_subjects').selectAll()
    if (opts?.ids !== undefined) {
      query = query.where('id', 'in', opts.ids)
    }
    if (opts?.examIds !== undefined) {
      query = query.where('examId', 'in', opts.examIds)
    }
    if (opts?.subjectIds !== undefined) {
      query = query.where('subjectId', 'in', opts.subjectIds)
    }
    return (await query.execute()).map(mapRow)
  },
  upsert: async (input) => {
    const rows = await runBatchesInSequence(ensureArray(input), (batch) =>
      db
        .insertInto('student_exam_subjects')
        .values(
          batch.map((subject) => ({
            createdAt: subject.createdAt.getTime(),
            data: StudentExamSubjectDataSchema.toStore({
              finalGrade: subject.finalGrade,
              yearlyGrade: subject.yearlyGrade,
            }),
            examId: subject.examId,
            id: subject.id,
            subjectId: subject.subjectId,
            updatedAt: subject.updatedAt.getTime(),
          }))
        )
        .onConflict((oc) =>
          oc.column('id').doUpdateSet({
            data: (eb) => eb.ref('excluded.data'),
            examId: (eb) => eb.ref('excluded.examId'),
            subjectId: (eb) => eb.ref('excluded.subjectId'),
            updatedAt: (eb) => eb.ref('excluded.updatedAt'),
          })
        )
        .returningAll()
        .execute()
    )
    return rows.map(mapRow)
  },
})
