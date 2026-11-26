import z from 'zod'
import { GradeScaleIdSchema } from '#api/library/entites/grade-scale/grade-scale.js'

export const GradeScaleOutputSchema = z.object({
  bestGrade: z.number(),
  gradeLabels: z.string().array().nullable(),
  id: GradeScaleIdSchema,
  isDeletable: z.boolean(),
  worstGrade: z.number(),
})

export type GradeScaleOutput = z.infer<typeof GradeScaleOutputSchema>
