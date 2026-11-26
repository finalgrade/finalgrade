import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { TeachingGroup } from '@repo/api/library/entites/teaching-groups/teaching-group.js'
import { IconButton } from '@repo/ui/components/icon-button.js'
import { inArray, useLiveQuery } from '@tanstack/react-db'
import { linkOptions, useNavigate, useSearch } from '@tanstack/react-router'
import type { SortingState } from '@tanstack/react-table'
import React from 'react'
import { PiCaretRight } from 'react-icons/pi'
import { teacherCollection } from '@/api/db/teacher.js'
import { useActiveSchoolYear, useIsAdmin } from '@/api/queries.js'
import { createDataTableFilterItems } from '@/components/data-table/data-table-filter/index.js'
import { fuzzySort } from '@/components/data-table/helper.js'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
} from '@/components/data-table/index.js'
import { EMPTY_SORTING_STATE } from '@/components/data-table/types.js'
import {
  searchBarValueToSearchParams,
  searchParamsToSearchBarValue,
} from '@/lib/router-helper.js'
import type { CourseRouteSearch } from '@/routes/_authenticated/courses/course.jsx'
import { type CourseListItem, useCourseList } from './hook.js'

const getCourseNavigationParams = (item: CourseListItem) => {
  const classGroupId = item.classGroup?.id || ('' as ClassGroup['id'])
  const teachingGroupId = item.teachingGroup?.id || ('' as TeachingGroup['id'])
  const subjectId = item.subject.id

  return linkOptions({
    from: '/courses/',
    search: {
      classGroupId,
      semesterIndex: undefined,
      subjectId,
      teachingGroupId,
    } satisfies CourseRouteSearch,
    to: '/courses/course',
  })
}

const columnHelper = createColumnHelper<DataTableFeatures, CourseListItem>()

const columns = [
  columnHelper.accessor('subject.displayName', {
    cell: (info) => info.getValue(),
    header: () => 'Fach',
    size: 2,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('singleGradeLevel', {
    cell: (info) => info.getValue(),
    header: () => 'Klassenstufe',
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('classGroupDisplayName', {
    cell: (info) => info.getValue(),
    header: () => 'Klasse',
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('teachingGroupDisplayName', {
    cell: (info) => info.getValue(),
    header: () => 'Gruppe',
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('semesters', {
    cell: (info) => {
      const data = info.row.original

      const teacherIds = data.semesters.flatMap((s) =>
        s.teachers.map((t) => t.id)
      )

      const { data: teacherSubjectAssignments = [] } = useLiveQuery({
        query: (q) => {
          if (teacherIds.length === 0) {
            return null
          }

          const query = q
            .from({
              t: teacherCollection,
            })
            .where(({ t }) => inArray(t.id, teacherIds))

          return query
        },
      })

      return teacherSubjectAssignments.map((ct) => ct.lastName).join(', ')
    },
    enableSorting: false,
    header: () => 'Lehrer',
    minSize: 3,
    sortFn: fuzzySort,
  }),
  columnHelper.display({
    cell: (info) => {
      const navigate = useNavigate({
        from: '/courses/',
      })

      return (
        <div className="flex w-full justify-end">
          <IconButton
            label={'Kurs öffnen'}
            onClick={(e) => {
              e.preventDefault()
              const data = info.row.original

              const params = getCourseNavigationParams(data)

              navigate(params)
            }}
          >
            <PiCaretRight />
          </IconButton>
        </div>
      )
    },
    header: () => 'Aktionen',
    id: 'actions',
    minSize: 1,
  }),
]

const courseTableFilterItems = createDataTableFilterItems<CourseListItem>([
  {
    getUniqueValue: (data) => ({ uniqueValue: data.subject.displayName }),
    label: 'Fach',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({
      uniqueValue: data.classGroupDisplayName ?? '',
    }),
    label: 'Klasse',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({
      uniqueValue: data.teachingGroupDisplayName ?? '',
    }),
    label: 'Gruppe',
    type: 'string',
  },
  {
    getUniqueValue: (data) =>
      data.gradeLevels.map((level) => ({ uniqueValue: level })),
    label: 'Klassenstufe',
    type: 'number',
  },
])

export const CourseTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/courses/',
  })
  const searchParams = useSearch({
    from: '/_authenticated/courses/',
  })
  const sorting: SortingState = searchParams.sort
    ? searchParams.sort
    : EMPTY_SORTING_STATE

  const activeSchoolYear = useActiveSchoolYear()

  const isAdmin = useIsAdmin()
  const courseList = useCourseList(
    activeSchoolYear.schoolYearId,
    isAdmin ? 'ALL' : 'MY_COURSES'
  )

  return (
    <DataTable
      columns={columns}
      tableFilterItems={courseTableFilterItems}
      searchBarValue={searchParamsToSearchBarValue(searchParams)}
      onSearchBarValueChange={(nextSearchBarValue) => {
        navigate({
          replace: true,
          search: (prev) => ({
            ...prev,
            ...searchBarValueToSearchParams(nextSearchBarValue),
          }),
        })
      }}
      sorting={sorting}
      data={courseList}
      onSortingChange={(newSort) => {
        navigate({
          search: (prev) => ({ ...prev, sort: newSort }),
        })
      }}
      onRowClick={(row) => {
        const params = getCourseNavigationParams(row)

        navigate(params)
      }}
    />
  )
}
