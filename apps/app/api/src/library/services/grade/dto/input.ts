import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { GradeSuffixSchema } from '#api/library/entites/grade/grade.js'
import { GradeTypeSchema } from '#api/library/entites/grade/grade-type.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'

export const GradeInputSchema = z.object({
  assessmentId: AssessmentIdSchema,
  studentId: StudentIdSchema,
  suffix: GradeSuffixSchema,
  type: GradeTypeSchema,
  value: z.string(),
})

export type GradeInput = z.infer<typeof GradeInputSchema>
