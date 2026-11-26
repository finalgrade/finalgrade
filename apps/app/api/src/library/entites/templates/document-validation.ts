import type { Validation } from '@repo/document-validation'
import z from 'zod'

export type DocumentValidation = Validation<
  any,
  {
    title: string
    description: string
    level?: 'error' | 'warning'
  }
>

export const DocumentValidationSchema = z
  .object({
    description: z.string(),
    level: z.enum(['error', 'warning']).optional(),
    title: z.string(),
    when: z.record(z.string(), z.any()),
  })
  .transform((validation) => validation as DocumentValidation)
