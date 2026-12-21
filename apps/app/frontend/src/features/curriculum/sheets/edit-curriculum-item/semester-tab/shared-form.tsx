import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { EducationTrack } from '@repo/api/library/entites/settings/education-tracks.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { Bilingual } from '@repo/api/library/entites/subject-semester/bilingual.js'
import type { CurriculumItemSemesterOutput } from '@repo/api/library/services/curriculum-item-semester/dto/output.js'
import type { SubjectSemesterOutput } from '@repo/api/library/services/subject-semester/dto/output.js'
import { formOptions } from '@tanstack/react-form'

// settings of a curriculum item in one grade level
export interface CurriculumItemGradeLevelValue {
  gradeLevel: GradeLevel
  active: CurriculumItemSemesterOutput['active']
  isMandatory: CurriculumItemSemesterOutput['isMandatory']
  category: CurriculumItemSemesterOutput['category']
  subjectArea: CurriculumItemSemesterOutput['subjectArea']
  groupingMode: CurriculumItemSemesterOutput['groupingMode']
  reportComment: CurriculumItemSemesterOutput['reportComment']
}

// settings of a subject in one grade level
export interface SubjectGradeLevelValue {
  gradeLevel: GradeLevel
  graded: SubjectSemesterOutput['graded']
  examEnabled: SubjectSemesterOutput['examEnabled']
  calculationScope: SubjectSemesterOutput['calculationScope']
  calculationSettingsId: SubjectSemesterOutput['calculationSettingsId']
  reportComment: SubjectSemesterOutput['reportComment']
  bilingual: Bilingual
}

export interface SubjectFormValue {
  subjectId: Subject['id']
  subjectDisplayName: string
  // false: the subject does not exist in this education track in this year
  active: SubjectSemesterOutput['active']
  gradeLevels: SubjectGradeLevelValue[]
}

export interface EducationTrackFormValue {
  educationTrack: EducationTrack
  gradeLevels: CurriculumItemGradeLevelValue[]
  subjects: SubjectFormValue[]
}

export interface CurriculumFormValue {
  educationTracks: EducationTrackFormValue[]
}

export const curriculumFormOpts = formOptions({
  defaultValues: {
    educationTracks: [],
  } satisfies CurriculumFormValue as CurriculumFormValue,
})
