import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import {
  GroupingModeSchema,
  SubjectCategorySchema,
} from '#api/library/entites/curriculum-item-semester/curriculum-item-semester.js'
import { SubjectAreaSchema } from '#api/library/entites/curriculum-item-semester/subject-area.js'
import { GradeLevelSchema } from '#api/library/entites/gradelevel/gradelevel.js'
import { SemesterIdSchema } from '#api/library/entites/semester/semester.js'
import { EducationTrackSchema } from '#api/library/entites/settings/education-tracks.js'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'

export const CurriculumItemSemesterKeyInputSchema = z.object({
  curriculumItemId: CurriculumItemIdSchema,
  educationTrack: EducationTrackSchema,
  gradeLevel: GradeLevelSchema,
  semesterId: SemesterIdSchema,
})

export type CurriculumItemSemesterKeyInput = z.infer<
  typeof CurriculumItemSemesterKeyInputSchema
>

export const CurriculumItemSemesterUpsertInputSchema =
  CurriculumItemSemesterKeyInputSchema.extend({
    active: z.boolean(),
    category: SubjectCategorySchema,
    groupingMode: GroupingModeSchema,
    isMandatory: z.boolean(),
    reportComment: DocumentTextSchema,
    subjectArea: SubjectAreaSchema,
  })

export type CurriculumItemSemesterUpsertInput = z.infer<
  typeof CurriculumItemSemesterUpsertInputSchema
>

export const CurriculumItemSemesterDeleteInputSchema =
  CurriculumItemSemesterKeyInputSchema

export type CurriculumItemSemesterDeleteInput = CurriculumItemSemesterKeyInput
