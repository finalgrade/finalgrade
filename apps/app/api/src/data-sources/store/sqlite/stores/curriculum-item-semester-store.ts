import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type { ExpressionBuilder } from 'kysely'
import type {
  CurriculumItemSemesterKey,
  CurriculumItemSemesterStore,
} from '#api/library/context/stores.js'
import type { CurriculumItemSemester } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { createCurriculumItemSemesterId } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'
import type { KyselyDbConnection, SqliteDB } from '../kysely/db.js'
import {
  CurriculumItemSemesterDataSchema,
  type SqliteCurriculumItemSemester,
} from '../schema/timebased/curriculum-item-semesters.js'

const whereKeyIn =
  (keys: CurriculumItemSemesterKey[]) =>
  (eb: ExpressionBuilder<SqliteDB, 'curriculum_item_semesters'>) =>
    eb.or(
      keys.map(({ curriculumItemId, semesterId, educationTrack, gradeLevel }) =>
        eb.and([
          eb('curriculumItemId', '=', curriculumItemId),
          eb('semesterId', '=', semesterId),
          eb('educationTrack', '=', educationTrack),
          eb('gradeLevel', '=', gradeLevel),
        ])
      )
    )

const mapRow = (row: SqliteCurriculumItemSemester): CurriculumItemSemester => {
  const data = CurriculumItemSemesterDataSchema.fromStore(row.data)
  const educationTrack = row.educationTrack as EducationTrack
  const gradeLevel = row.gradeLevel as GradeLevel
  const curriculumItemId =
    row.curriculumItemId as CurriculumItemSemester['curriculumItemId']
  const semesterId = row.semesterId as CurriculumItemSemester['semesterId']

  return {
    active: data.active,
    category: data.category,
    createdAt: new Date(row.createdAt),
    curriculumItemId,
    deletedAt: row.deletedAt ? new Date(row.deletedAt) : null,
    educationTrack,
    gradeLevel,
    groupingMode: data.groupingMode,
    id: createCurriculumItemSemesterId({
      curriculumItemId,
      educationTrack,
      gradeLevel,
      semesterId,
    }),
    isMandatory: data.isMandatory,
    reportComment: data.reportComment,
    semesterId,
    subjectArea: data.subjectArea,
    updatedAt: new Date(row.updatedAt),
  }
}

export const createCurriculumItemSemesterStore = (db: KyselyDbConnection) => {
  const store: CurriculumItemSemesterStore = {
    delete: async (input) => {
      const now = Date.now()
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .updateTable('curriculum_item_semesters')
          .set({ deletedAt: now })
          .where(whereKeyIn(batch))
          .execute()
      })
    },
    getAll: async (opts) => {
      let query = db.selectFrom('curriculum_item_semesters').selectAll()
      if (opts?.curriculumItemIds !== undefined) {
        query = query.where('curriculumItemId', 'in', opts.curriculumItemIds)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }
      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    getById: async (
      { curriculumItemId, semesterId, educationTrack, gradeLevel },
      opts
    ) => {
      let query = db
        .selectFrom('curriculum_item_semesters')
        .selectAll()
        .where('curriculumItemId', '=', curriculumItemId)
        .where('semesterId', '=', semesterId)
        .where('educationTrack', '=', educationTrack)
        .where('gradeLevel', '=', gradeLevel)

      if (!opts?.includeDeleted) {
        query = query.where('deletedAt', 'is', null)
      }

      const row = await query.executeTakeFirst()

      return row ? mapRow(row) : null
    },
    purge: async (input) => {
      // the subject semesters are removed by the cascading foreign key
      await runBatchesInSequence(ensureArray(input), async (batch) => {
        await db
          .deleteFrom('curriculum_item_semesters')
          .where(whereKeyIn(batch))
          .execute()
      })
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('curriculum_item_semesters')
            .values(
              batch.map((i) => ({
                createdAt: (i.createdAt ?? new Date()).getTime(),
                curriculumItemId: i.curriculumItemId,
                data: CurriculumItemSemesterDataSchema.toStore({
                  active: i.active,
                  category: i.category,
                  groupingMode: i.groupingMode,
                  isMandatory: i.isMandatory,
                  reportComment: i.reportComment,
                  subjectArea: i.subjectArea,
                }),
                deletedAt: i.deletedAt ? new Date(i.deletedAt).getTime() : null,
                educationTrack: i.educationTrack,
                gradeLevel: i.gradeLevel,
                semesterId: i.semesterId,
                updatedAt: Date.now(),
              }))
            )
            .onConflict((oc) =>
              oc
                .columns([
                  'semesterId',
                  'curriculumItemId',
                  'educationTrack',
                  'gradeLevel',
                ])
                .doUpdateSet({
                  data: (eb) => eb.ref('excluded.data'),
                  deletedAt: (eb) => eb.ref('excluded.deletedAt'),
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
