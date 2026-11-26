import type { Brand } from '@repo/utils'
import z from 'zod'
import type { Assessment } from '../assessment/assessment.js'
import type { Student } from '../student/student.js'

export type GradeId = Brand<string, 'GradeId'>

export const createGradeId = ({
  assessmentId,
  studentId,
}: {
  assessmentId: Assessment['id']
  studentId: Student['id']
}): GradeId => {
  return `${assessmentId}/${studentId}` as GradeId
}

export const GradeIdSchema = z
  .string()
  .transform((val) => val as GradeId)
  .refine(
    (val) => {
      const [assessmentId, studentId] = val.split('/')
      return !!assessmentId && !!studentId
    },
    {
      message:
        'Invalid GradeId format. Expected format: assessmentId/studentId',
    }
  )
