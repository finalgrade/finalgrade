import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import {
  GroupingModeSchema,
  SubjectCategorySchema,
} from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { CurriculumItemSemesterIdSchema } from '#api/library/entites/curriculum-item-semester/curriculum-item-semester-id.js'
import { SubjectAreaSchema } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SchoolYearIdSchema } from '#api/library/entites/semester/school-year-id.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'

export const CurriculumItemSemesterOutputSchema = z.object({
  active: z.boolean(),
  category: SubjectCategorySchema,
  curriculumItemId: CurriculumItemIdSchema,
  educationTrack: EducationTrackSchema,
  gradeLevel: GradeLevelSchema,
  groupingMode: GroupingModeSchema,
  id: CurriculumItemSemesterIdSchema,
  isMandatory: z.boolean(),
  reportComment: DocumentTextSchema,
  schoolYearId: SchoolYearIdSchema,
  semesterId: SemesterIdSchema,
  subjectArea: SubjectAreaSchema,
})

export type CurriculumItemSemesterOutput = z.infer<
  typeof CurriculumItemSemesterOutputSchema
>
