import type { Brand } from '@repo/utils'
import z from 'zod'

export type SchoolYearId = Brand<number, 'schoolYearId'>

// every school year is represented by its starting year, e.g., 2023 for the 2023-2024 school year
// every new school year starts at 01.08 and ends at 31.07 of the next year
export const SchoolYearIdSchema = z
  .number()
  .int()
  .min(2000)
  .max(3000)
  .transform((year) => year as SchoolYearId)
