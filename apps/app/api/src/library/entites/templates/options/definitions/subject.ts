import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const SubjectSelectOptionTypeValueSchema = z
  .object({
    curriculumItemId: CurriculumItemIdSchema,
    subjectIds: SubjectIdSchema.array(),
  })
  .array()

export type SubjectSelectOptionTypeValue = z.infer<
  typeof SubjectSelectOptionTypeValueSchema
>

export const SubjectSelectOptionTypeSchema = z.object({
  required: z.boolean().optional(),
  type: z.literal('subjects'),
})
