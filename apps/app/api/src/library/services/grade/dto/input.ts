import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { GradeValueSchema } from '#api/library/entites/grade/grade-value.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'

export const GradeInputSchema = z.object({
  assessmentId: AssessmentIdSchema,
  studentId: StudentIdSchema,
  value: GradeValueSchema,
})

export type GradeInput = z.infer<typeof GradeInputSchema>
