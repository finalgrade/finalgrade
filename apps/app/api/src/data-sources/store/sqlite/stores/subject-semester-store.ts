import { ensureArray, runBatchesInSequence } from '@repo/utils'
import type {
  SubjectSemesterKey,
  SubjectSemesterStore,
} from '#api/library/context/stores.js'
import type { GradeLevel } from '#api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '#api/library/entites/settings/education-tracks.js'
import { BilingualSchema } from '#api/library/entites/subject-semester/bilingual.js'
import type { SubjectSemester } from '#api/library/entites/subject-semester/subject-semester.js'
import { createSubjectSemesterId } from '#api/library/entites/subject-semester/subject-semester-id.js'
import type { KyselyDbConnection } from '../kysely/db.js'
import {
  type SqliteSubjectSemester,
  SubjectSemesterDataSchema,
} from '../schema/timebased/subject-semesters.js'

const mapRow = (row: SqliteSubjectSemester): SubjectSemester => {
  const data = SubjectSemesterDataSchema.fromStore(row.data)
  const educationTrack = row.educationTrack as EducationTrack
  const gradeLevel = row.gradeLevel as GradeLevel
  const curriculumItemId =
    row.curriculumItemId as SubjectSemester['curriculumItemId']
  const semesterId = row.semesterId as SubjectSemester['semesterId']
  const subjectId = row.subjectId as SubjectSemester['subjectId']

  return {
    active: data.active,
    bilingual: BilingualSchema.catch(null).parse(data.bilingual),
    calculationScope: data.calculationScope,
    calculationSettingsId:
      row.calculationSettingsId as SubjectSemester['calculationSettingsId'],
    createdAt: new Date(row.createdAt),
    curriculumItemId,
    educationTrack,
    examEnabled: data.examEnabled,
    graded: data.graded,
    gradeLevel,
    id: createSubjectSemesterId({
      curriculumItemId,
      educationTrack,
      gradeLevel,
      semesterId,
      subjectId,
    }),
    reportComment: data.reportComment,
    semesterId,
    subjectId,
    updatedAt: new Date(row.updatedAt),
  }
}

export const createSubjectSemesterStore = (db: KyselyDbConnection) => {
  const store: SubjectSemesterStore = {
    delete: async (input) => {
      await runBatchesInSequence(
        ensureArray<SubjectSemesterKey>(input),
        async (batch) => {
          await db
            .deleteFrom('subject_semesters')
            .where((eb) =>
              eb.or(
                batch.map(
                  ({
                    curriculumItemId,
                    semesterId,
                    educationTrack,
                    gradeLevel,
                    subjectId,
                  }) =>
                    eb.and([
                      eb('curriculumItemId', '=', curriculumItemId),
                      eb('semesterId', '=', semesterId),
                      eb('educationTrack', '=', educationTrack),
                      eb('gradeLevel', '=', gradeLevel),
                      eb('subjectId', '=', subjectId),
                    ])
                )
              )
            )
            .execute()
        }
      )
    },
    getAll: async (opts) => {
      let query = db.selectFrom('subject_semesters').selectAll()
      if (opts?.curriculumItemIds !== undefined) {
        query = query.where('curriculumItemId', 'in', opts.curriculumItemIds)
      }
      if (opts?.subjectIds !== undefined) {
        query = query.where('subjectId', 'in', opts.subjectIds)
      }
      if (opts?.semesterIds !== undefined) {
        query = query.where('semesterId', 'in', opts.semesterIds)
      }

      const rows = await query.execute()
      return rows.map(mapRow)
    },
    upsert: async (input) => {
      const rows = await runBatchesInSequence(
        ensureArray(input),
        async (batch) => {
          return db
            .insertInto('subject_semesters')
            .values(
              batch.map((i) => ({
                calculationSettingsId: i.calculationSettingsId,
                createdAt: (i.createdAt ?? new Date()).getTime(),
                curriculumItemId: i.curriculumItemId,
                data: SubjectSemesterDataSchema.toStore({
                  active: i.active,
                  bilingual: i.bilingual,
                  calculationScope: i.calculationScope,
                  examEnabled: i.examEnabled,
                  graded: i.graded,
                  reportComment: i.reportComment,
                }),
                educationTrack: i.educationTrack,
                gradeLevel: i.gradeLevel,
                semesterId: i.semesterId,
                subjectId: i.subjectId,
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
                  'subjectId',
                ])
                .doUpdateSet({
                  calculationSettingsId: (eb) =>
                    eb.ref('excluded.calculationSettingsId'),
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
  return store
}
