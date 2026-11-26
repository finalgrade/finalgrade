import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentSemesterStore } from '#api/library/context/stores.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { Student } from '#api/library/entites/student/student.js'
import {
  createStudentSemesterId,
  type StudentSemester,
} from '#api/library/entites/student-semester/student-semester.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentSemester,
  StudentSemesterDataSchema,
} from '../schema/timebased/student-semesters.js'

export const mapStudentSemesterSqliteData = (
  row: SqliteStudentSemester
): StudentSemester => {
  const data = StudentSemesterDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    classGroupId: row.classGroupId as StudentSemester['classGroupId'] | null,
    config: data.config,
    createdAt,
    id: createStudentSemesterId({
      semesterId: row.semesterId as StudentSemester['semesterId'],
      studentId: row.studentId as StudentSemester['studentId'],
    }),
    semesterId: row.semesterId as StudentSemester['semesterId'],
    studentId: row.studentId as StudentSemester['studentId'],
    updatedAt,
  }
}

export const createStudentSemesterStore = (
  db: KyselyDbConnection
): StudentSemesterStore => {
  const store: StudentSemesterStore = {
    delete: async (input) => {
      const items = ensureArray(input)
      await runBatchesInSequence(items, async (batch) => {
        const rows = ensureArray(batch)
        if (!rows.length) {
          return
        }
        await db
          .deleteFrom('student_semesters')
          .where((eb) =>
            eb.or(
              rows.map(({ studentId, semesterId }) =>
                eb.and([
                  eb('studentId', '=', studentId),
                  eb('semesterId', '=', semesterId),
                ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('student_semesters').selectAll()
      if (opts?.studentIds !== undefined) {
        query = query.where('studentId', 'in', opts.studentIds)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }
      if (opts?.classGroupIds !== undefined) {
        query = query.where('classGroupId', 'in', opts.classGroupIds)
      }
      const rows = await query.execute()
      return rows.map(mapStudentSemesterSqliteData)
    },
    getById: async ({ studentId, semesterId }) => {
      const row = await db
        .selectFrom('student_semesters')
        .selectAll()
        .where('studentId', '=', studentId)
        .where('semesterId', '=', semesterId)
        .executeTakeFirst()
      if (!row) {
        return null
      }
      return mapStudentSemesterSqliteData(row)
    },
    upsert: async (input) => {
      const insertedRows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          if (!batch.length) {
            return []
          }
          return db
            .insertInto('student_semesters')
            .values(
              batch.map((m) => ({
                classGroupId: m.classGroupId,
                createdAt: (m.createdAt ?? new Date()).getTime(),
                data: StudentSemesterDataSchema.toStore({
                  config: m.config,
                }),
                semesterId: m.semesterId,
                studentId: m.studentId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.columns(['studentId', 'semesterId']).doUpdateSet({
                classGroupId: (eb) => eb.ref('excluded.classGroupId'),
                data: (eb) => eb.ref('excluded.data'),
                updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              })
            )
            .returningAll()
            .execute()
        }
      )
      return store.getAll({
        semesterIds: insertedRows.map((r) => r.semesterId as Semester['id']),
        studentIds: insertedRows.map((r) => r.studentId as Student['id']),
      })
    },
  }
  return store
}
