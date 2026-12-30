import type { StudentExamComponent } from '../entites/student-exam-component/student-exam-component.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanStudentExamComponent = (
  component: StudentExamComponent
): StudentExamComponent => ({
  ...component,
  grade: cleanGradeValue(component.grade) || '',
})
