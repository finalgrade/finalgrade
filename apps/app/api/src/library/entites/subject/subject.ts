import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'
import type { CurriculumItem } from '../curriculum-item/curriculum-item.js'

export const SubjectIdSchema = NanoIdSchema.transform(
  (id) => id as Subject['id']
)

export interface Subject {
  id: Brand<string, 'subject'>
  curriculumItemId: CurriculumItem['id']
  displayName: string
  createdAt: Date
  updatedAt: Date
  deletedAt: Date | null
}
