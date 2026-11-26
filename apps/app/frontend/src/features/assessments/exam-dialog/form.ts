import type { StudentSubjectSemester } from '@repo/api/library/entites/student-subject-semester/student-subject-semester.js'
import { formOptions } from '@tanstack/react-form'

export interface StudentSubjectSemestersFormFields {
  grades: Array<{
    studentId: StudentSubjectSemester['studentId']
    grades: StudentSubjectSemester['grades']['exam']
  }>
}

export const examFormOpts = formOptions({
  defaultValues: {
    grades: [] as StudentSubjectSemestersFormFields['grades'],
  } as StudentSubjectSemestersFormFields,
})
