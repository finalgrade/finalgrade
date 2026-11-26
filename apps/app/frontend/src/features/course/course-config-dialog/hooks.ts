import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useSearch } from '@tanstack/react-router'
import { unique } from 'remeda'
import { subjectSemesterCollection } from '@/api/db/subject-semesters.js'
import { useActiveSchoolYear } from '@/api/queries.js'

export const useCourseConfigDialogParams = (): {
  subjectId: Subject['id']
  classGroupId: ClassGroup['id'] | null
  teachingGroupId: TeachingGroup['id'] | null
  dialogIsOpen: boolean
} => {
  const { subjectId, classGroupId, teachingGroupId, courseDetailIsOpen } =
    useSearch({
      from: '/_authenticated/courses/',
    })

  return {
    classGroupId: classGroupId ?? null,
    dialogIsOpen: !!courseDetailIsOpen,
    subjectId: subjectId || ('' as Subject['id']),
    teachingGroupId: teachingGroupId ?? null,
  }
}

export const useSubjectGradeLevels = (
  subjectId: Subject['id']
): GradeLevel[] | undefined => {
  const activeSchoolYear = useActiveSchoolYear()

  const { data: configs } = useLiveQuery({
    query: (q) =>
      q
        .from({ config: subjectSemesterCollection })
        .where(({ config }) =>
          and(
            eq(config.subjectId, subjectId),
            eq(config.active, true),
            eq(config.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .select(({ config }) => ({
          gradeLevel: config.gradeLevel,
          id: config.id,
        })),
  })

  const gradeLevels = unique(configs.map((config) => config.gradeLevel)).sort(
    (a, b) => a - b
  )

  if (gradeLevels.length === 0) {
    return undefined
  }

  return gradeLevels
}
