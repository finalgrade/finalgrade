import type { Brand } from '@repo/utils'
import z from 'zod'

export type GradeLevel = Brand<number, 'grade-level'>
export const GradeLevelSchema = z.coerce
  .number()
  .int()
  .nonnegative()
  .max(99)
  .transform((n) => n as GradeLevel)
