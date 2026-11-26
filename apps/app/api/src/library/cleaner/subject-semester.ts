import type { SubjectSemester } from '../entites/subject-semester/subject-semester.js'

export const cleanSubjectSemester = (
  subjectSemester: SubjectSemester
): SubjectSemester => ({
  ...subjectSemester,
})
