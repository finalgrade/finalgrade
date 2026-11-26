import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { CourseConfigStore } from '#api/library/context/stores.js'
import type { CourseConfig } from '#api/library/entites/course-config/course-config.js'
import { createCourseConfigId } from '#api/library/entites/course-config/group-config-id.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  CourseConfigDataSchema,
  type SqliteCourseConfig,
} from '../schema/timebased/course-config.js'

const mapRow = (row: SqliteCourseConfig): CourseConfig => {
  const data = CourseConfigDataSchema.fromStore(row.data)
  const createdAt = new Date(row.createdAt)
  const updatedAt = new Date(row.updatedAt)

  const groupId =
    (row.classGroupId as CourseConfig['classGroupId']) ??
    (row.teachingGroupId as CourseConfig['teachingGroupId'])

  return {
    classGroupId: row.classGroupId as CourseConfig['classGroupId'],
    createdAt,
    id: createCourseConfigId({
      groupId,
      schoolYearId: row.schoolYearId as CourseConfig['schoolYearId'],
      subjectId: row.subjectId as CourseConfig['subjectId'],
      type: row.classGroupId ? 'classGroup' : 'teachingGroup',
    }),
    schoolYearId: row.schoolYearId as CourseConfig['schoolYearId'],
    settings: data.settings,
    subjectId: row.subjectId as CourseConfig['subjectId'],
    teachingGroupId: row.teachingGroupId as CourseConfig['teachingGroupId'],
    updatedAt,
  }
}

export const createCourseConfigStore = (db: KyselyDbConnection) => {
  const courseConfigStore: CourseConfigStore = {
    delete: async (input) => {
      const list = ensureArray(input)
      await runBatchesInSequence(list, async (batch) => {
        const rows = ensureArray(batch)
        await db
          .deleteFrom('course_configs')
          .where((eb) =>
            eb.or(
              rows.map(
                ({ subjectId, schoolYearId, classGroupId, teachingGroupId }) =>
                  eb.and([
                    eb('subjectId', '=', subjectId),
                    eb('schoolYearId', '=', schoolYearId),
                    eb('classGroupId', '=', classGroupId),
                    eb('teachingGroupId', '=', teachingGroupId),
                  ])
              )
            )
          )
          .execute()
      })
    },
    getAll: async (filter) => {
      let query = db.selectFrom('course_configs').selectAll()
      if (filter?.subjectIds !== undefined) {
        query = query.where('subjectId', 'in', filter.subjectIds)
      }
      if (filter?.schoolYearIds !== undefined) {
        query = query.where('schoolYearId', 'in', filter.schoolYearIds)
      }
      if (filter?.classGroupIds !== undefined) {
        query = query.where('classGroupId', 'in', filter.classGroupIds)
      }

      if (filter?.teachingGroupIds !== undefined) {
        query = query.where('teachingGroupId', 'in', filter.teachingGroupIds)
      }
      const rows = await query.execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('course_configs')
            .values(
              batch.map((i) => ({
                classGroupId: i.classGroupId,
                createdAt: (i.createdAt ?? new Date()).getTime(),
                data: CourseConfigDataSchema.toStore({
                  settings: i.settings,
                }),
                schoolYearId: i.schoolYearId,
                subjectId: i.subjectId,
                teachingGroupId: i.teachingGroupId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc
                .columns([
                  'subjectId',
                  'schoolYearId',
                  'teachingGroupId',
                  'classGroupId',
                ])
                .doUpdateSet({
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
  return courseConfigStore
}
