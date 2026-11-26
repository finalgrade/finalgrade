import { SystemError } from '@repo/utils'
import type { StudentSubjectAssignment } from '../entites/student-subject-assignment/subject-assignment.js'
import type { Subject } from '../entites/subject/subject.js'

export const cleanStudentSubjectAssignment = (
  input: StudentSubjectAssignment,
  options: {
    subjects: Subject[]
  }
): StudentSubjectAssignment => {
  // check is subjectId belongs to curriculumItem

  const subject = options.subjects.find((s) => s.id === input.subjectId)

  if (!subject) {
    throw new SystemError(
      `Subject with ID ${input.subjectId} does not exist in the provided subjects.`,
      'BAD_REQUEST'
    )
  }

  if (subject.curriculumItemId !== input.curriculumItemId) {
    throw new SystemError(
      `Subject with ID ${input.subjectId} does not belong to curriculum item with ID ${input.curriculumItemId}.`,
      'BAD_REQUEST'
    )
  }

  return input
}
