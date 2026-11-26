import type { Brand } from '@repo/utils'
import z from 'zod'
import type { ClassGroup } from '#api/library/entites/class-group/class-group.js'
import type { Subject } from '#api/library/entites/subject/subject.js'
import type { TeachingGroup } from '#api/library/entites/teaching-groups/teaching-group.js'
import type { SchoolYearId } from '../semester/school-year-id.js'

export type CourseConfigId = Brand<string, 'CourseConfigId'>

export const createCourseConfigId = ({
  subjectId,
  schoolYearId,
  type,
  groupId,
}: {
  schoolYearId: SchoolYearId
  subjectId: Subject['id']
  type: 'classGroup' | 'teachingGroup'
  groupId: ClassGroup['id'] | TeachingGroup['id'] | null
}): CourseConfigId => {
  if (groupId === null) {
    throw new Error('groupId cannot be null when creating CourseConfigId')
  }

  return `${schoolYearId}/${subjectId}/${type === 'classGroup' ? 'c' : 't'}/${groupId}` as CourseConfigId
}

export const CourseConfigIdSchema = z
  .string()
  .transform((val) => val as CourseConfigId)
  .refine(
    (val) => {
      const [schoolYearId, subjectId, type, groupId] = val.split('/')
      return !!schoolYearId && !!subjectId && !!type && !!groupId
    },
    {
      message:
        'Invalid CourseConfigId format. Expected format: schoolYearId/subjectId/type/groupId',
    }
  )
