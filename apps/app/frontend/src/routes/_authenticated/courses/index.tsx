import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { createFileRoute } from '@tanstack/react-router'
import {
  parseTableSearchParams,
  type TableSearchParams,
} from '@/lib/router-helper.js'

interface CourseRouteSearch extends TableSearchParams {
  subjectId?: Subject['id']
  classGroupId?: ClassGroup['id']
  teachingGroupId?: TeachingGroup['id']
  courseDetailIsOpen?: boolean
}

export const Route = createFileRoute('/_authenticated/courses/')({
  validateSearch: (search: Record<string, unknown>) => {
    const tableSearchParams = parseTableSearchParams(search)

    return {
      ...tableSearchParams,
      classGroupId: search.classGroupId
        ? String(search.classGroupId)
        : undefined,
      courseDetailIsOpen: search.courseDetailIsOpen === true ? true : undefined,
      gradeLevel: search.gradeLevel
        ? (Number(search.gradeLevel) as GradeLevel)
        : undefined,
      subjectId: search.subjectId ? String(search.subjectId) : undefined,
      teachingGroupId: search.teachingGroupId
        ? String(search.teachingGroupId)
        : undefined,
    } as CourseRouteSearch
  },
})
