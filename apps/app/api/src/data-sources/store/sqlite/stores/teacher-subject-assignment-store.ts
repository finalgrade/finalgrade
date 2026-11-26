import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { TeacherSubjectAssignmentStore } from '#api/library/context/stores.js'
import type { TeacherSubjectAssignment } from '#api/library/entites/teacher-subject-assignment/teacher-subject-assignment.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteTeacherSubjectAssignment,
  TeacherSubjectAssignmentDataSchema,
} from '../schema/timebased/teacher-subject-assignments.js'

const mapRow = (
  row: SqliteTeacherSubjectAssignment
): TeacherSubjectAssignment => {
  const data = TeacherSubjectAssignmentDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    classGroupId: row.classGroupId as TeacherSubjectAssignment['classGroupId'],
    createdAt,
    id: row.id as TeacherSubjectAssignment['id'],
    semesterId: row.semesterId as TeacherSubjectAssignment['semesterId'],
    subjectId: row.subjectId as TeacherSubjectAssignment['subjectId'],
    teacherId: row.teacherId as TeacherSubjectAssignment['teacherId'],
    teachingGroupId:
      row.teachingGroupId as TeacherSubjectAssignment['teachingGroupId'],
    updatedAt,
  }
}

export const createTeacherSubjectAssignmentStore = (db: KyselyDbConnection) => {
  const store: TeacherSubjectAssignmentStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('teacher_subject_assignments')
          .where('id', 'in', ensureArray(batch))
          .execute()
      })
    },
    deleteAll: async () => {
      await db.deleteFrom('teacher_subject_assignments').execute()
    },
    getAll: async (filter) => {
      let query = db
        .selectFrom('teacher_subject_assignments')
        .innerJoin(
          'teachers',
          'teachers.id',
          'teacher_subject_assignments.teacherId'
        )
        .where('teachers.deletedAt', 'is', null)
        .selectAll('teacher_subject_assignments')
      if (filter?.teacherIds !== undefined) {
        query = query.where(
          'teacher_subject_assignments.teacherId',
          'in',
          filter.teacherIds
        )
      }
      if (filter?.subjectIds !== undefined) {
        query = query.where(
          'teacher_subject_assignments.subjectId',
          'in',
          filter.subjectIds
        )
      }
      if (filter?.semesterIds !== undefined) {
        query = query.where(
          'teacher_subject_assignments.semesterId',
          'in',
          filter.semesterIds
        )
      }
      if (filter?.classGroupIds !== undefined) {
        query = query.where(
          'teacher_subject_assignments.classGroupId',
          'in',
          filter.classGroupIds
        )
      }
      if (filter?.teachingGroupIds !== undefined) {
        query = query.where(
          'teacher_subject_assignments.teachingGroupId',
          'in',
          filter.teachingGroupIds
        )
      }
      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (id) => {
      const row = await db
        .selectFrom('teacher_subject_assignments')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
      return row ? mapRow(row) : null
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('teacher_subject_assignments')
            .values(
              batch.map((i) => ({
                classGroupId: i.classGroupId,
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: TeacherSubjectAssignmentDataSchema.toStore({}),
                id: i.id,
                semesterId: i.semesterId,
                subjectId: i.subjectId,
                teacherId: i.teacherId,
                teachingGroupId: i.teachingGroupId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc.column('id').doUpdateSet({
                classGroupId: (eb) => eb.ref('excluded.classGroupId'),
                data: (eb) => eb.ref('excluded.data'),
                semesterId: (eb) => eb.ref('excluded.semesterId'),
                subjectId: (eb) => eb.ref('excluded.subjectId'),
                teacherId: (eb) => eb.ref('excluded.teacherId'),
                teachingGroupId: (eb) => eb.ref('excluded.teachingGroupId'),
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
  return store
}
