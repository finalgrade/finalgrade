import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const SubjectOutputSchema = z.object({
  createdAt: z.number(),
  curriculumItemId: CurriculumItemIdSchema,
  deletedAt: z.number().nullable(),
  displayName: NameSchema,
  id: SubjectIdSchema,
  updatedAt: z.number(),
})

export type SubjectOutput = z.infer<typeof SubjectOutputSchema>
