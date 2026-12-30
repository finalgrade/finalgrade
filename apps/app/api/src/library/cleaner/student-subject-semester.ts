import type { StudentSubjectSemester } from '../entites/student-subject-semester/student-subject-semester.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanStudentSubjectSemester = (
  d: StudentSubjectSemester
): StudentSubjectSemester => ({
  ...d,
  grades: {
    reportGrade: {
      type: d.grades.reportGrade.type,
      value: cleanGradeValue(d.grades.reportGrade.value) || '',
    },
    researchPaper:
      d.grades.researchPaper === null
        ? null
        : {
            grade: {
              value: cleanGradeValue(d.grades.researchPaper.grade.value) || '',
            },
            topic: d.grades.researchPaper.topic.trim(),
          },
  },
})
