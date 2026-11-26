import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'

export const CurriculumItemUpsertInputSchema = z.object({
  description: z.string(),
  displayName: NameSchema,
  id: CurriculumItemIdSchema,
})

export type CurriculumItemUpsertInput = z.infer<
  typeof CurriculumItemUpsertInputSchema
>
