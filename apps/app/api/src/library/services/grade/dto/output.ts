import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { GradeIdSchema } from '#api/library/entites/grade/grade-id.js'
import { GradeValueSchema } from '#api/library/entites/grade/grade-value.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'

export const ListGradeArgsSchema = z.object({
  assessmentIds: AssessmentIdSchema.array(),
})

export type ListGradeArgs = z.infer<typeof ListGradeArgsSchema>

export const GradeOutputSchema = z.object({
  assessmentId: AssessmentIdSchema,
  id: GradeIdSchema,
  studentId: StudentIdSchema,
  updatedAt: z.iso.datetime(),
  value: GradeValueSchema,
})

export type GradeOutput = z.infer<typeof GradeOutputSchema>
