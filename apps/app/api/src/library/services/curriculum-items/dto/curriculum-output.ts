import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'

export const CurriculumItemOutputSchema = z.object({
  description: z.string(),
  displayName: NameSchema,
  id: CurriculumItemIdSchema,
})

export type CurriculumItemOutput = z.infer<typeof CurriculumItemOutputSchema>
