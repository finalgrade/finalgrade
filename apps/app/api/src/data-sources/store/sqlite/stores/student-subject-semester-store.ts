import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentSubjectSemesterStore } from '#api/library/context/stores.js'
import type { StudentSubjectSemester } from '#api/library/entites/student-subject-semester/student-subject-semester.js'
import { createStudentSubjectSemesterId } from '#api/library/entites/student-subject-semester/student-subject-semester-id.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentSubjectSemester,
  StudentSubjectSemesterDataSchema,
} from '../schema/timebased/student-subject-semester.js'

const mapRow = (row: SqliteStudentSubjectSemester): StudentSubjectSemester => {
  const data = StudentSubjectSemesterDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    achievementLevel: data.achievementLevel,
    createdAt,
    grades: data.grades,
    id: createStudentSubjectSemesterId({
      semesterId: row.semesterId as StudentSubjectSemester['semesterId'],
      studentId: row.studentId as StudentSubjectSemester['studentId'],
      subjectId: row.subjectId as StudentSubjectSemester['subjectId'],
    }),
    semesterId: row.semesterId as StudentSubjectSemester['semesterId'],
    studentId: row.studentId as StudentSubjectSemester['studentId'],
    subjectId: row.subjectId as StudentSubjectSemester['subjectId'],
    updatedAt,
  }
}

export const createStudentSubjectSemesterStore = (db: KyselyDbConnection) => {
  const studentSubjectSemesterStore: StudentSubjectSemesterStore = {
    delete: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        const rows = ensureArray(batch)
        await db
          .deleteFrom('student_subject_semesters')
          .where((eb) =>
            eb.or(
              rows.map(({ subjectId, semesterId, studentId }) =>
                eb.and([
                  eb('subjectId', '=', subjectId),
                  eb('semesterId', '=', semesterId),
                  eb('studentId', '=', studentId),
                ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (filter) => {
      let query = db.selectFrom('student_subject_semesters').selectAll()
      if (filter?.subjectIds !== undefined) {
        query = query.where('subjectId', 'in', filter.subjectIds)
      }
      if (filter?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', filter.semesterIds)
      }
      if (filter?.studentIds !== undefined) {
        query = query.where('studentId', 'in', filter.studentIds)
      }
      const rows = await query.execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('student_subject_semesters')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: StudentSubjectSemesterDataSchema.toStore({
                  achievementLevel: i.achievementLevel,
                  grades: i.grades,
                }),
                semesterId: i.semesterId,
                studentId: i.studentId,
                subjectId: i.subjectId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.columns(['subjectId', 'semesterId', 'studentId']).doUpdateSet({
                data: (eb) => eb.ref('excluded.data'),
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
  return studentSubjectSemesterStore
}
