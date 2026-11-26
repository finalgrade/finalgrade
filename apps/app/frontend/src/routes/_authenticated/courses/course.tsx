import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createFileRoute } from '@tanstack/react-router'

export interface CourseRouteSearch {
  semesterIndex?: number
  subjectId?: Subject['id']
  classGroupId?: ClassGroup['id']
  teachingGroupId?: TeachingGroup['id']
  groupSheetTabId?: 'student' | null
}

export const Route = createFileRoute('/_authenticated/courses/course')({
  validateSearch: (search: Record<string, unknown>) => {
    return {
      classGroupId: search.classGroupId
        ? (String(search.classGroupId) as ClassGroup['id'])
        : undefined,
      groupSheetTabId: search.groupSheetTabId
        ? (String(search.groupSheetTabId) as 'student')
        : undefined,
      semesterIndex:
        search.semesterIndex !== undefined
          ? Number(search.semesterIndex)
          : undefined,
      subjectId: search.subjectId
        ? (String(search.subjectId) as Subject['id'])
        : undefined,
      teachingGroupId: search.teachingGroupId
        ? (String(search.teachingGroupId) as TeachingGroup['id'])
        : undefined,
    } as CourseRouteSearch
  },
})
