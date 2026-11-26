import { NameSchema } from '@repo/utils'
import z from 'zod'
import { CurriculumItemIdSchema } from '#api/library/entites/curriculum-item/curriculum-item.js'
import { SubjectIdSchema } from '#api/library/entites/subject/subject.js'

export const UpsertSubjectInputSchema = z.object({
  curriculumItemId: CurriculumItemIdSchema,
  deletedAt: z.number().nullable().optional(),
  displayName: NameSchema,
  id: SubjectIdSchema,
})

export type UpsertSubjectInput = z.infer<typeof UpsertSubjectInputSchema>
