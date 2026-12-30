import { type Brand, NanoIdSchema } from '@repo/utils'
import type { Semester } from '../semester/semester.js'
import type { Student } from '../student/student.js'
import type { GraduationType } from './graduation-type.js'

export const StudentExamIdSchema = NanoIdSchema.transform(
  (id) => id as StudentExam['id']
)

export interface StudentExam {
  id: Brand<string, 'student-exam'>
  studentId: Student['id']
  semesterId: Semester['id']
  graduationType: GraduationType
  attempt: number
  createdAt: Date
  updatedAt: Date
}
