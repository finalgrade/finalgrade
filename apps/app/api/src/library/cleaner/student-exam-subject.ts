import type { StudentExamSubject } from '../entites/student-exam-subject/student-exam-subject.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanStudentExamSubject = (
  subject: StudentExamSubject
): StudentExamSubject => ({
  ...subject,
  finalGrade: cleanGradeValue(subject.finalGrade) || '',
  yearlyGrade: cleanGradeValue(subject.yearlyGrade) || '',
})
