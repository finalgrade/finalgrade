import z from 'zod'
import { CalculationSettingIdSchema } from '#api/library/entites/calculation-settings/calculation-settings.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'
import { BilingualSchema } from '#api/library/entites/subject-semester/bilingual.js'
import { CalculationScopeSchema } from '#api/library/entites/subject-semester/subject-semester.js'
import { DocumentTextSchema } from '#api/library/entites/text-template/document-text.js'
import { CurriculumItemSemesterKeyInputSchema } from '#api/library/services/curriculum-item-semester/dto/input.js'

export const SubjectSemesterKeyInputSchema =
  CurriculumItemSemesterKeyInputSchema.extend({
    subjectId: SubjectIdSchema,
  })

export type SubjectSemesterKeyInput = z.infer<
  typeof SubjectSemesterKeyInputSchema
>

export const SubjectSemesterUpsertInputSchema =
  SubjectSemesterKeyInputSchema.extend({
    active: z.boolean(),
    bilingual: BilingualSchema,
    calculationScope: CalculationScopeSchema,
    calculationSettingsId: CalculationSettingIdSchema.nullable(),
    examEnabled: z.boolean(),
    graded: z.boolean(),
    reportComment: DocumentTextSchema,
  })

export type SubjectSemesterUpsertInput = z.infer<
  typeof SubjectSemesterUpsertInputSchema
>

export const SubjectSemesterDeleteInputSchema = SubjectSemesterKeyInputSchema

export type SubjectSemesterDeleteInput = SubjectSemesterKeyInput
