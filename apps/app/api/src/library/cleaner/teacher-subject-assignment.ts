import { SystemError } from '@repo/utils'
import type { TeacherSubjectAssignment } from '../entites/teacher-subject-assignment/teacher-subject-assignment.js'

export const cleanTeacherSubjectAssignment = (
  st: TeacherSubjectAssignment
): TeacherSubjectAssignment => {
  if (!st.teachingGroupId && !st.classGroupId) {
    throw new SystemError(
      'Either teachingGroupId or classGroupId must be set',
      'BAD_REQUEST'
    )
  }

  return {
    ...st,
  }
}
