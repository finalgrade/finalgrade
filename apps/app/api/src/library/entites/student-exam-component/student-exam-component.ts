import { type Brand, NanoIdSchema } from '@repo/utils'
import type { IsoDate } from '#api/library/helper/schema.js'
import type { StudentExamSubject } from '../student-exam-subject/student-exam-subject.js'
import type { StudentExamComponentType } from './student-exam-component-type.js'

export interface StudentExamComponent {
  id: Brand<string, 'student-exam-component'>
  examSubjectId: StudentExamSubject['id']
  type: StudentExamComponentType
  grade: string
  date: IsoDate | null
  createdAt: Date
  updatedAt: Date
}

export const StudentExamComponentIdSchema = NanoIdSchema.transform(
  (id) => id as StudentExamComponent['id']
)
