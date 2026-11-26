import { SystemError } from '@repo/utils'
import type { CourseConfig } from '../entites/course-config/course-config.js'

export const cleanCourseConfig = (st: CourseConfig): CourseConfig => {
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
