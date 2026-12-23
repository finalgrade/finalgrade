import { createTeachingGroupSuffix } from '@repo/api/library/services/teaching-groups/helper.js'
import { Sheet } from '@repo/ui/components/sheet.js'
import { and, eq, useLiveQuery } from '@tanstack/react-db'
import { useNavigate } from '@tanstack/react-router'
import { teachingGroupCollection } from '@/api/db/teaching-group.js'
import { useActiveSchoolYear } from '@/api/queries.jsx'
import type { CourseRouteSearch } from '@/routes/_authenticated/courses/course.jsx'
import { useCourseParams, useCourseSubject } from '../hooks.js'
import { StudentsTabContent } from './student-tab.jsx'

export const EditCourseConfigSheet = () => {
  const { groupSheetTabId, teachingGroupId } = useCourseParams()
  const activeSchoolYear = useActiveSchoolYear()
  const isOpen = !!groupSheetTabId

  const navigate = useNavigate({
    from: '/courses/course',
  })

  const { data: subject } = useCourseSubject()

  const { data: teachingGroup } = useLiveQuery({
    query: (q) => {
      if (!teachingGroupId) {
        return undefined
      }

      return q
        .from({
          group: teachingGroupCollection,
        })
        .where(({ group }) =>
          and(
            eq(group.schoolYearId, activeSchoolYear.schoolYearId),
            eq(group.id, teachingGroupId)
          )
        )
        .findOne()
    },
  })

  const teachingGroupDisplayName = teachingGroup
    ? createTeachingGroupSuffix({
      gradeLevels: teachingGroup.gradeLevels,
      teachingGroupIndex: teachingGroup.index,
    })
    : ''

  return (
    <Sheet.Root
      state={{
        isOpen,
        tabId: 'student',
      }}
      onChangeState={() => {
        navigate({
          replace: true,
          search: (prev) =>
            ({
              ...prev,
              groupSheetTabId: null,
            }) satisfies CourseRouteSearch,
        })
      }}
    >
      <Sheet.Header>
        <Sheet.Title
          title={`${subject?.displayName} ${teachingGroupDisplayName}` || ''}
        />
        <Sheet.TabList>
          <Sheet.TabTrigger value="student">Schüler</Sheet.TabTrigger>
        </Sheet.TabList>
      </Sheet.Header>

      <Sheet.Tabs>
        <StudentsTabContent
          onClose={() => {
            navigate({
              replace: true,
              search: (prev) =>
                ({
                  ...prev,
                  groupSheetTabId: null,
                }) satisfies CourseRouteSearch,
            })
          }}
        />
      </Sheet.Tabs>
    </Sheet.Root>
  )
}
