import type { Brand } from '@repo/utils'
import { NanoIdSchema } from '@repo/utils'

export const GradeScaleIdSchema = NanoIdSchema.transform(
  (id) => id as GradeScale['id']
)

export interface GradeScale {
  id: Brand<string, 'gradescale'>
  worstGrade: number
  bestGrade: number
  gradeLabels: string[] | null
  isDeletable: boolean
  createdAt: Date
  updatedAt: Date
}
