import type { Student } from '#api/library/entites/student/student.js'

type CompareableStudent = Pick<Student, 'firstName' | 'lastName'>

export const sortStudents = (
  studentA: CompareableStudent,
  studentB: CompareableStudent
): number => {
  return (
    studentA.lastName.localeCompare(studentB.lastName) ||
    studentA.firstName.localeCompare(studentB.firstName)
  )
}
