import type { StudentSubjectSemester } from '../entites/student-subject-semester/student-subject-semester.js'
import { cleanGradeValue } from './helper/clean-grade-value.js'

export const cleanStudentSubjectSemester = (
  d: StudentSubjectSemester
): StudentSubjectSemester => ({
  ...d,
  grades: {
    exam:
      d.grades.exam === null
        ? null
        : {
            finalGrade: {
              value: cleanGradeValue(d.grades.exam.finalGrade.value) || '',
            },
            oralExam: {
              value: cleanGradeValue(d.grades.exam.oralExam.value) || '',
            },
            writtenExam: {
              value: cleanGradeValue(d.grades.exam.writtenExam.value) || '',
            },
            yearlyGrade: {
              value: cleanGradeValue(d.grades.exam.yearlyGrade.value) || '',
            },
          },
    reportGrade: {
      type: d.grades.reportGrade.type,
      value: cleanGradeValue(d.grades.reportGrade.value) || '',
    },
  },
})
