import { z } from 'zod'
import { AssessmentIdSchema } from '#api/library/entites/assessment/assessment.js'
import { GradeSuffixSchema } from '#api/library/entites/grade/grade.js'
import { GradeIdSchema } from '#api/library/entites/grade/grade-id.js'
import { GradeTypeSchema } from '#api/library/entites/grade/grade-type.js'
import { StudentIdSchema } from '#api/library/entites/student/student.js'

export const ListGradeArgsSchema = z.object({
  assessmentIds: AssessmentIdSchema.array(),
})

export type ListGradeArgs = z.infer<typeof ListGradeArgsSchema>

export const GradeOutputSchema = z.object({
  assessmentId: AssessmentIdSchema,
  id: GradeIdSchema,
  studentId: StudentIdSchema,
  suffix: GradeSuffixSchema,
  type: GradeTypeSchema,
  updatedAt: z.iso.datetime(),
  value: z.string(),
})

export type GradeOutput = z.infer<typeof GradeOutputSchema>
