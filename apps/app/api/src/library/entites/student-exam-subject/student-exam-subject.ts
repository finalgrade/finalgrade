import { type Brand, NanoIdSchema } from '@repo/utils'
import type { StudentExam } from '../student-exam/student-exam.js'
import type { Subject } from '../subject/subject.js'

export const StudentExamSubjectIdSchema = NanoIdSchema.transform(
  (id) => id as StudentExamSubject['id']
)

export interface StudentExamSubject {
  id: Brand<string, 'student-exam-subject'>
  examId: StudentExam['id']
  subjectId: Subject['id']
  yearlyGrade: string
  finalGrade: string
  createdAt: Date
  updatedAt: Date
}
