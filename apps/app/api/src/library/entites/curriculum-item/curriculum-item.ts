import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'

export const CurriculumItemIdSchema = NanoIdSchema.transform(
  (id) => id as CurriculumItem['id']
)

export interface CurriculumItem {
  id: Brand<string, 'curriculumItem'>
  displayName: string
  description: string
  // hidden: boolean // you can't delete it, but you can hide it
  deletedAt: Date | null
  createdAt: Date
  updatedAt: Date
}
