import { type Brand, NameSchema } from '@repo/utils'
import z from 'zod'

export const AssessmentCategoryTypeSchema = z.enum([
  'regular',
  'exam',
  'practical',
])

export type AssessmentCategoryType = z.infer<
  typeof AssessmentCategoryTypeSchema
>

// Internal identifier, e.g. "klausur"
export type AssessmentCategoryName = Brand<string, 'AssessmentCategoryName'>

export const AssessmentCategoryNameSchema = z
  .string()
  .transform((name) => name as AssessmentCategoryName)

export const AssessmentCategorySchema = z.object({
  displayName: NameSchema,
  isDeletable: z.boolean(),
  name: AssessmentCategoryNameSchema,
  type: AssessmentCategoryTypeSchema,
})

export type AssessmentCategory = z.infer<typeof AssessmentCategorySchema>

export const DEFAULT_ASSESSMENT_CATEGORIES: AssessmentCategory[] = [
  {
    displayName: 'Klausuren',
    isDeletable: false,
    name: 'klausur' as AssessmentCategoryName,
    type: 'regular',
  },
  {
    displayName: 'Sonstige Noten',
    isDeletable: false,
    name: 'other' as AssessmentCategoryName,
    type: 'regular',
  },
]
