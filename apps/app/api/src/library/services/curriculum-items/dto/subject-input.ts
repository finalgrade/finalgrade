import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'

export const UpsertSubjectInputSchema = z.object({
  curriculumItemId: CurriculumItemIdSchema,
  deleted: z.boolean(),
  displayName: NameSchema,
})

export type UpsertSubjectInput = z.infer<typeof UpsertSubjectInputSchema>
