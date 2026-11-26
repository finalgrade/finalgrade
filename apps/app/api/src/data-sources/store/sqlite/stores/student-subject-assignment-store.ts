import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { StudentSubjectAssignmentStore } from '#api/library/context/stores.js'
import {
  createStudentSubjectAssignmentId,
  type StudentSubjectAssignment,
} from '#api/library/entites/student-subject-assignment/subject-assignment.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteStudentSubjectAssignment,
  StudentSubjectAssignmentDataSchema,
} from '../schema/timebased/students-subject-assignments.js'

const mapRow = (
  row: SqliteStudentSubjectAssignment
): StudentSubjectAssignment => {
  const data = StudentSubjectAssignmentDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    createdAt,
    curriculumItemId:
      row.curriculumItemId as StudentSubjectAssignment['curriculumItemId'],
    id: createStudentSubjectAssignmentId({
      curriculumItemId:
        row.curriculumItemId as StudentSubjectAssignment['curriculumItemId'],
      semesterId: row.semesterId as StudentSubjectAssignment['semesterId'],
      studentId: row.studentId as StudentSubjectAssignment['studentId'],
    }),
    semesterId: row.semesterId as StudentSubjectAssignment['semesterId'],
    studentId: row.studentId as StudentSubjectAssignment['studentId'],
    subjectId: row.subjectId as StudentSubjectAssignment['subjectId'],
    teachingGroupId:
      row.teachingGroupId as StudentSubjectAssignment['teachingGroupId'],
    updatedAt,
  }
}

export const createStudentSubjectAssignmentStore = (db: KyselyDbConnection) => {
  const store: StudentSubjectAssignmentStore = {
    deleteAll: async () => {
      await db.deleteFrom('student_subject_assignments').execute()
    },
    getAll: async (opts) => {
      let query = db.selectFrom('student_subject_assignments').selectAll()

      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }
      if (opts?.studentIds !== undefined) {
        query = query.where('studentId', 'in', opts.studentIds)
      }
      if (opts?.subjectIds !== undefined) {
        query = query.where('subjectId', 'in', opts.subjectIds)
      }
      if (opts?.teachingGroupId === null) {
        query = query.where('teachingGroupId', 'is', null)
      } else if (opts?.teachingGroupId) {
        query = query.where('teachingGroupId', '=', opts.teachingGroupId)
      }
      if (opts?.curriculumItemIds !== undefined) {
        query = query.where('curriculumItemId', 'in', opts.curriculumItemIds)
      }
      const rows = await query.execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('student_subject_assignments')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                curriculumItemId: i.curriculumItemId,
                data: StudentSubjectAssignmentDataSchema.toStore({}),
                semesterId: i.semesterId,
                studentId: i.studentId,
                subjectId: i.subjectId,
                teachingGroupId: i.teachingGroupId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc
                .columns(['studentId', 'semesterId', 'curriculumItemId'])
                .doUpdateSet({
                  data: (eb) => eb.ref('excluded.data'),
                  subjectId: (eb) => eb.ref('excluded.subjectId'),
                  teachingGroupId: (eb) => eb.ref('excluded.teachingGroupId'),
                  updatedAt: (eb) => eb.ref('excluded.updatedAt'),
                })
            )
            .returningAll()
            .execute()
        }
      )
      return store.getAll({
        studentIds: rows.map(
          (r) => r.studentId as StudentSubjectAssignment['studentId']
        ),
      })
    },
  }
  return store
}
