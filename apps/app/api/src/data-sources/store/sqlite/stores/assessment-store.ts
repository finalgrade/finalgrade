import { ensureArray, runBatchesInSequence } from '@repo/utils'
import { unique } from 'remeda'
import type { AssessmentStore } from '#api/library/context/stores.js'
import type { Assessment } from '#api/library/entites/assessment/assessment.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  AssessmentDataSchema,
  type SqliteAssessment,
} from '../schema/timebased/assessment.js'

const mapRow = (row: SqliteAssessment): Assessment => {
  const data = AssessmentDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)
  return {
    classGroupId: row.classGroupId as Assessment['classGroupId'],
    createdAt,
    displayName: row.displayName,
    id: row.id as Assessment['id'],
    semesterId: row.semesterId as Assessment['semesterId'],
    subjectId: row.subjectId as Assessment['subjectId'],
    teachingGroupId: row.teachingGroupId as Assessment['teachingGroupId'],
    type: data.type,
    updatedAt,
    writtenAt: data.writtenAt,
  }
}

export const createAssessmentStore = (db: KyselyDbConnection) => {
  const assessmentStore: AssessmentStore = {
    delete: async (input) => {
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        const ids = ensureArray(batch)
        await db.deleteFrom('grades').where('assessmentId', 'in', ids).execute()
        await db.deleteFrom('assessments').where('id', 'in', ids).execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('assessments').selectAll()
      if (opts?.ids !== undefined) {
        query = query.where('id', 'in', opts.ids)
      }
      if (opts?.subjectIds !== undefined) {
        query = query.where('subjectId', 'in', opts.subjectIds)
      }
      if (opts?.classGroupIds !== undefined) {
        query = query.where('classGroupId', 'in', opts.classGroupIds)
      }
      if (opts?.teachingGroupIds !== undefined) {
        query = query.where('teachingGroupId', 'in', opts.teachingGroupIds)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (id) => {
      const row = await db
        .selectFrom('assessments')
        .selectAll()
        .where('id', '=', id)
        .executeTakeFirst()
      return row ? mapRow(row) : null
    },
    getByStudentId: async ({ semesterIds, studentIds }) => {
      if (studentIds.length === 0 || semesterIds.length === 0) {
        return []
      }
      const gradeRows = await db
        .selectFrom('grades')
        .innerJoin('assessments', 'assessments.id', 'grades.assessmentId')
        .select('grades.assessmentId')
        .where('assessments.semesterId', 'in', semesterIds)
        .where('grades.studentId', 'in', studentIds)
        .execute()
      const assessmentIds = unique(gradeRows.map((r) => r.assessmentId))

      if (assessmentIds.length === 0) {
        return []
      }

      const rows = await db
        .selectFrom('assessments')
        .selectAll()
        .where('id', 'in', assessmentIds)
        .execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        if (!batch.length) {
          return
        }
        await db
          .insertInto('assessments')
          .values(
            batch.map((a) => ({
              classGroupId: a.classGroupId,
              createdAt: (a.createdAt ?? new Date()).getTime(),
              data: AssessmentDataSchema.toStore({
                type: a.type,
                writtenAt: a.writtenAt,
              }),
              displayName: a.displayName,
              id: a.id,
              semesterId: a.semesterId,
              subjectId: a.subjectId,
              teachingGroupId: a.teachingGroupId,
              updatedAt: Date.now(),
            }))
          )
          .onConflict((oc) =>
            oc.column('id').doUpdateSet({
              classGroupId: (eb) => eb.ref('excluded.classGroupId'),
              data: (eb) => eb.ref('excluded.data'),
              displayName: (eb) => eb.ref('excluded.displayName'),
              semesterId: (eb) => eb.ref('excluded.semesterId'),
              subjectId: (eb) => eb.ref('excluded.subjectId'),
              teachingGroupId: (eb) => eb.ref('excluded.teachingGroupId'),
              updatedAt: (eb) => eb.ref('excluded.updatedAt'),
            })
          )
          .execute()
      })
      const ids = list.map((a) => a.id)
      const rows = await db
        .selectFrom('assessments')
        .selectAll()
        .where('id', 'in', ids)
        .execute()
      return rows.map(mapRow)
    },
  }
  return assessmentStore
}
