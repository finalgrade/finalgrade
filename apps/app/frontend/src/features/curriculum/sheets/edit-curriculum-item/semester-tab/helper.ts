import type { CurriculumItem } from '@repo/api/library/entites/curriculum-item/curriculum-item.js'
import { createCurriculumItemSemesterId } from '@repo/api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { SchoolYearId } from '@repo/api/library/entites/semester/school-year-id.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import { createSubjectSemesterId } from '@repo/api/library/entites/subject-semester/subject-semester-id.js'
import type { CurriculumItemSemesterOutput } from '@repo/api/library/services/curriculum-item-semester/dto/output.js'
import type { SemesterOutput } from '@repo/api/library/services/semesters/dto/output.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'
import type { SubjectOutput } from '@repo/api/library/services/subjects/dto/output.js'
import { unique } from 'remeda'
import type {
  CurriculumFormValue,
  CurriculumItemGradeLevelValue,
  SubjectGradeLevelValue,
} from './shared-form.js'

export const getCurriculumFormValue = ({
  curriculumItemId,
  subjects,
  curriculumItemSemesters,
  subjectSemesters,
  defaultItemGradeLevel,
  defaultSubjectGradeLevel,
  educationTracks,
  gradeLevels,
}: {
  curriculumItemId: CurriculumItem['id']
  subjects: SubjectOutput[]
  curriculumItemSemesters: CurriculumItemSemesterOutput[]
  subjectSemesters: SubjectSemesterOutput[]
  defaultItemGradeLevel: Omit<CurriculumItemGradeLevelValue, 'gradeLevel'>
  defaultSubjectGradeLevel: Omit<SubjectGradeLevelValue, 'gradeLevel'>
  educationTracks: EducationTrack[]
  gradeLevels: GradeLevel[]
}): CurriculumFormValue => {
  return {
    educationTracks: educationTracks.map((educationTrack) => {
      // every semester of the school year has the same settings, we just take the first one found
      const existingItemSemesters = curriculumItemSemesters.filter(
        (cis) =>
          cis.curriculumItemId === curriculumItemId &&
          cis.educationTrack === educationTrack
      )

      const existingSubjectSemesters = subjectSemesters.filter(
        (ss) =>
          ss.curriculumItemId === curriculumItemId &&
          ss.educationTrack === educationTrack
      )

      const offeredGradeLevels = unique(
        existingItemSemesters.map((cis) => cis.gradeLevel)
      ).sort((a, b) => a - b)

      return {
        educationTrack,
        gradeLevels: gradeLevels.map((gradeLevel) => {
          const existing = existingItemSemesters.find(
            (cis) => cis.gradeLevel === gradeLevel
          )

          return {
            active: existing?.active ?? defaultItemGradeLevel.active,
            category: existing?.category ?? defaultItemGradeLevel.category,
            gradeLevel,
            groupingMode:
              existing?.groupingMode ?? defaultItemGradeLevel.groupingMode,
            isMandatory:
              existing?.isMandatory ?? defaultItemGradeLevel.isMandatory,
            reportComment:
              existing?.reportComment ?? defaultItemGradeLevel.reportComment,
            subjectArea:
              existing?.subjectArea ?? defaultItemGradeLevel.subjectArea,
          }
        }),
        offeredGradeLevels,
        subjects: subjects.map((subject) => {
          const subjectRows = existingSubjectSemesters.filter(
            (ss) => ss.subjectId === subject.id
          )

          const active =
            subjectRows.length > 0
              ? subjectRows.some((ss) => ss.active)
              : offeredGradeLevels.length > 0

          return {
            active,
            gradeLevels: gradeLevels.map((gradeLevel) => {
              const existing = subjectRows.find(
                (ss) => ss.gradeLevel === gradeLevel
              )

              return {
                bilingual:
                  existing?.bilingual ?? defaultSubjectGradeLevel.bilingual,
                calculationScope:
                  existing?.calculationScope ??
                  defaultSubjectGradeLevel.calculationScope,
                calculationSettingsId:
                  existing?.calculationSettingsId ??
                  defaultSubjectGradeLevel.calculationSettingsId,
                examEnabled:
                  existing?.examEnabled ?? defaultSubjectGradeLevel.examEnabled,
                graded: existing?.graded ?? defaultSubjectGradeLevel.graded,
                gradeLevel,
                reportComment:
                  existing?.reportComment ??
                  defaultSubjectGradeLevel.reportComment,
              }
            }),
            subjectDisplayName: subject.displayName,
            subjectId: subject.id,
          }
        }),
      }
    }),
  }
}

export const getCurriculumItemUpsertData = ({
  curriculumItemId,
  formValue,
  semesters,
  schoolYearId,
}: {
  curriculumItemId: CurriculumItem['id']
  formValue: CurriculumFormValue
  semesters: SemesterOutput[]
  schoolYearId: SchoolYearId
}): {
  curriculumItemSemesters: CurriculumItemSemesterOutput[]
  subjectSemesters: SubjectSemesterOutput[]
} => {
  const curriculumItemSemesters: CurriculumItemSemesterOutput[] = []
  const subjectSemesters: SubjectSemesterOutput[] = []

  formValue.educationTracks.forEach((track) => {
    semesters.forEach((semester) => {
      const gradeLevels = track.gradeLevels.map((gl) => gl.gradeLevel)

      gradeLevels.forEach((gradeLevel) => {
        const itemGradeLevel = track.gradeLevels.find(
          (gl) => gl.gradeLevel === gradeLevel
        )

        if (!itemGradeLevel) {
          return
        }

        const key = {
          curriculumItemId,
          educationTrack: track.educationTrack,
          gradeLevel,
          semesterId: semester.id,
        }

        curriculumItemSemesters.push({
          ...key,
          active: itemGradeLevel.active,
          category: itemGradeLevel.category,
          groupingMode: itemGradeLevel.groupingMode,
          id: createCurriculumItemSemesterId(key),
          isMandatory: itemGradeLevel.isMandatory,
          reportComment: itemGradeLevel.reportComment,
          schoolYearId,
          subjectArea: itemGradeLevel.subjectArea,
        })

        track.subjects.forEach((subject) => {
          const subjectGradeLevel = subject.gradeLevels.find(
            (gl) => gl.gradeLevel === gradeLevel
          )

          if (!subjectGradeLevel) {
            return
          }

          subjectSemesters.push({
            ...key,
            active: subject.active,
            bilingual: subjectGradeLevel.bilingual,
            calculationScope: subjectGradeLevel.calculationScope,
            calculationSettingsId: subjectGradeLevel.calculationSettingsId,
            examEnabled: subjectGradeLevel.examEnabled,
            graded: subjectGradeLevel.graded,
            id: createSubjectSemesterId({
              ...key,
              subjectId: subject.subjectId,
            }),
            reportComment: subjectGradeLevel.reportComment,
            schoolYearId,
            subjectId: subject.subjectId,
          })
        })
      })
    })
  })

  return { curriculumItemSemesters, subjectSemesters }
}
