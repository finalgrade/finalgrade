import z from 'zod'
import { GradeScaleIdSchema } from '#api/library/entites/grade-scale/grade-scale.js'

export const UpsertGradeScaleInputSchema = z.object({
  bestGrade: z.number().min(0).max(255),
  gradeLabels: z.string().array().max(255).nullable(),
  id: GradeScaleIdSchema,
  worstGrade: z.number().min(0).max(255),
})

export type UpsertGradeScaleInput = z.infer<typeof UpsertGradeScaleInputSchema>
