import type { Assessment } from '../assessment/assessment.js'
import type { Student } from '../student/student.js'
import type { GradeId } from './grade-id.js'
import type { GradeValue } from './grade-value.js'

export interface Grade {
  id: GradeId
  assessmentId: Assessment['id']
  studentId: Student['id']
  value: GradeValue
  createdAt: Date
  updatedAt: Date
}
