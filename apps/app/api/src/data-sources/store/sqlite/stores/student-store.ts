import {
  ensureArray,
  runBatchesInSequence,
  uniqueObjectsByKey,
} from '@repo/utils'
import type { StudentStore } from '#api/library/context/stores.js'
import type { Semester } from '#api/library/entites/semester/semester.js'
import type { Student } from '#api/library/entites/student/student.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudent,
  StudentDataSchema,
} from '../schema/evergreen/students.js'

export const mapStudentSqliteData = (row: SqliteStudent): Student => {
  const data = StudentDataSchema.fromStore(row.data)

  return {
    active: row.active !== 0,
    birthCountry: data.birthCountry,
    birthDate: row.birthDate,
    birthPlace: data.birthPlace,
    createdAt: new Date(row.createdAt),
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    firstName: row.firstName,
    id: row.id as Student['id'],
    lastName: row.lastName,
    nationality: data.nationality,
    updatedAt: new Date(row.updatedAt),
    userId: row.userId as Student['userId'],
  }
}

export const createStudentStore = (db: KyselyDbConnection) => {
  const studentStore: StudentStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('students')
          .set({ deletedAt: now })
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let studentIdsBySemester: string[] | undefined
      if (opts?.semesterId) {
        const memberships = await db
          .selectFrom('student_semesters')
          .select('studentId')
          .where('semesterId', '=', opts.semesterId)
          .execute()
        studentIdsBySemester = memberships.map((m) => m.studentId)
        if (studentIdsBySemester.length === 0) {
          return []
        }
      }

      let query = db.selectFrom('students').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (studentIdsBySemester !== undefined) {
        query = query.where('id', 'in', studentIdsBySemester)
      }
      if (opts?.active !== undefined) {
        query = query.where('active', '=', opts.active ? 1 : 0)
      }
      if (opts?.firstName) {
        query = query.where('firstName', 'like', `%${opts.firstName}%`)
      }
      if (opts?.lastName) {
        query = query.where('lastName', 'like', `%${opts.lastName}%`)
      }

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapStudentSqliteData)
    },
    getByClassGroupId: async (opts) => {
      const studentRows = await db
        .selectFrom('student_semesters')
        .innerJoin('students', 'students.id', 'student_semesters.studentId')
        .where('student_semesters.classGroupId', 'in', opts.groupIds)
        .where('student_semesters.semesterId', 'in', opts.semesterIds)
        .where('students.deletedAt', 'is', null)
        .selectAll('students')
        .execute()
      return uniqueObjectsByKey(studentRows.map(mapStudentSqliteData))
    },
    getById: async (id, opts) => {
      let query = db.selectFrom('students').selectAll().where('id', '=', id)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()
      return row ? mapStudentSqliteData(row) : null
    },
    getByTeachingGroupId: async (opts) => {
      const assignments = await db
        .selectFrom('student_subject_assignments')
        .select(['studentId', 'semesterId'])
        .where('teachingGroupId', 'in', opts.teachingGroupIds)
        .where('semesterId', 'in', opts.semesterIds)
        .execute()
      if (!assignments.length) {
        return []
      }
      const studentIds = [...new Set(assignments.map((a) => a.studentId))]
      const studentRows = await db
        .selectFrom('students')
        .selectAll()
        .where('id', 'in', studentIds)
        .where('deletedAt', 'is', null)
        .execute()
      const studentMap = new Map(studentRows.map((s) => [s.id, s]))
      const seen = new Set<string>()
      return assignments
        .filter((a) => {
          if (seen.has(a.studentId) || !studentMap.has(a.studentId)) {
            return false
          }
          seen.add(a.studentId)
          return true
        })
        .map((a) => {
          const student = studentMap.get(a.studentId)
          if (!student) {
            throw new Error(`Missing student row for ${a.studentId}`)
          }

          return {
            semesterId: a.semesterId as Semester['id'],
            student: mapStudentSqliteData(student),
          }
        })
    },
    purge: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        const ids = ensureArray(batch)
        await db.deleteFrom('grades').where('studentId', 'in', ids).execute()
        await db
          .deleteFrom('student_subject_semesters')
          .where('studentId', 'in', ids)
          .execute()
        await db.deleteFrom('students').where('id', 'in', ids).execute()
      })
    },
    upsert: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        await db
          .insertInto('students')
          .values(
            batch.map((s) => ({
              active: s.active ? 1 : 0,
              birthDate: s.birthDate ?? null,
              createdAt: s.createdAt.getTime?.() ?? Date.now(),
              data: StudentDataSchema.toStore({
                birthCountry: s.birthCountry,
                birthPlace: s.birthPlace,
                nationality: s.nationality,
              }),
              deletedAt: s.deletedAt ? new Date(s.deletedAt).getTime() : null,
              firstName: s.firstName,
              id: s.id,
              lastName: s.lastName,
              updatedAt: Date.now(),
              userId: s.userId ?? null,
            }))
          )
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({
              active: (eb) => eb.ref('excluded.active'),
              birthDate: (eb) => eb.ref('excluded.birthDate'),
              data: (eb) => eb.ref('excluded.data'),
              deletedAt: (eb) => eb.ref('excluded.deletedAt'),
              firstName: (eb) => eb.ref('excluded.firstName'),
              lastName: (eb) => eb.ref('excluded.lastName'),
              updatedAt: (eb) => eb.ref('excluded.updatedAt'),
              userId: (eb) => eb.ref('excluded.userId'),
            })
          )
          .execute()
      })
      const ids = list.map((s) => s.id)
      const rows = await db
        .selectFrom('students')
        .selectAll()
        .where('id', 'in', ids)
        .execute()
      return rows.map(mapStudentSqliteData)
    },
  }
  return studentStore
}
