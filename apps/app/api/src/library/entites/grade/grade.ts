import z from 'zod'
import type { Assessment } from '../assessment/assessment.js'
import type { Student } from '../student/student.js'
import type { GradeId } from './grade-id.js'
import type { GradeType } from './grade-type.js'

export const GradeSuffixSchema = z.enum(['+', '-']).nullable()
export type GradeSuffix = z.infer<typeof GradeSuffixSchema>

export interface Grade {
  id: GradeId
  assessmentId: Assessment['id']
  studentId: Student['id']
  value: string
  suffix: GradeSuffix
  type: GradeType
  createdAt: Date
  updatedAt: Date
}
