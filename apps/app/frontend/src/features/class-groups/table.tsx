import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { shortenHumanName } from '@repo/api/library/services/document/human-name-helper.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Badge } from '@repo/ui/components/badge.jsx'
import { Button } from '@repo/ui/components/button.js'
import { Empty } from '@repo/ui/components/empty.js'
import { SYMBOLS } from '@repo/utils'
import { and, eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { SortingState } from '@tanstack/react-table'
import React, { useMemo } from 'react'
import {
  PiBookOpenBold,
  PiGearBold,
  PiPencilSimpleLine,
  PiUserBold,
  PiUserCircleBold,
} from 'react-icons/pi'
import { unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { useSettings } from '@/api/db/settings.js'
import { studentSemesterCollection } from '@/api/db/student-semester.js'
import { useActiveSchoolYear, useClassGroups } from '@/api/queries.js'
import { BulkActionBar } from '@/components/data-table/bulk-actions-bar/index.js'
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
import { useClassGroupStudents, useClassGroupTeachers } from './hooks.js'
import {
  createNewClassGroup,
  useEditClassGroupSheet,
} from './sheets/edit-classgroup-sheet/use-edit-classgroup-sheet.js'

interface ClassGroupTableData {
  id: ClassGroup['id']
  educationTracks: EducationTrack[]
  gradeLevel: ClassGroup['gradeLevel']
  displayName: string
}

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ClassGroupTableData
>()

const columns = [
  columnHelper.accessor('displayName', {
    cell: (info) => info.getValue(),
    header: () => 'Name',
    meta: {
      headerIcon: <PiUserCircleBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('gradeLevel', {
    cell: (info) => {
      return info.getValue().toString().padStart(2, '0')
    },
    header: () => 'Stufe',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('educationTracks', {
    cell: (info) => {
      const settings = useSettings()

      if (!settings) {
        return null
      }

      const educationTracks = info.getValue()

      if (educationTracks.length === 0) {
        return null
      }

      const educationTrackDisplayNames = educationTracks.map(
        (track) => EDUCATION_TRACK_DISPLAY_NAMES[track]
      )

      return (
        <Badge colorMode="gray">{educationTrackDisplayNames.join(', ')}</Badge>
      )
    },
    header: () => 'Bildungsgang',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('id', {
    cell: (info) => {
      const classGroupId = info.getValue()

      const { data: teachers } = useClassGroupTeachers(classGroupId)

      return (
        unique(
          teachers?.map((t) => {
            const teacherDisplayName = shortenHumanName({
              firstName: t.firstName,
              lastName: t.lastName,
              title: t.academicTitle,
            })
            return teacherDisplayName.fullName
          }) || []
        ).join(', ') || SYMBOLS.none
      )
    },
    header: () => 'Klassenlehrer',
    id: 'classGroupTeachers',
    meta: {
      headerIcon: <PiUserBold />,
    },
    size: 2,
    sortFn: 'fuzzy',
  }),
  columnHelper.accessor('id', {
    cell: (info) => {
      const classGroupId = info.getValue()

      const studentSemesters = useClassGroupStudents(classGroupId)

      const studentCountMap = new Map<Semester['id'], number>()

      studentSemesters.forEach((studentSemester) => {
        const semesterId = studentSemester.semesterId
        const currentCount = studentCountMap.getOrInsert(semesterId, 0)

        studentCountMap.set(semesterId, currentCount + 1)
      })

      const studentCounts = unique(Array.from(studentCountMap.values()))

      if (studentCounts.length === 0) {
        return 0
      }

      return studentCounts.join(' | ')
    },
    header: () => 'Anzahl Schüler',
    id: 'studentCount',
    meta: {
      headerIcon: <PiUserBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.display({
    cell: (info) => {
      const group = info.row.original
      return (
        <div className="flex w-full justify-end">
          <button
            type="button"
            onClick={() => {
              useEditClassGroupSheet.open({
                classGroupId: group.id,
                mode: 'update',
                tabId: 'general',
              })
            }}
            className="flex items-center gap-1 rounded-sm border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:border-gray-400 hover:bg-gray-50"
          >
            <PiPencilSimpleLine /> Bearbeiten
          </button>
        </div>
      )
    },
    header: () => 'Aktionen',
    id: 'actions',
    meta: {
      headerIcon: <PiGearBold />,
    },
    size: 120,
  }),
]

const classGroupTableFilterItems =
  createDataTableFilterItems<ClassGroupTableData>([
    {
      getUniqueValue: (data) => ({ uniqueValue: data.displayName }),
      label: 'Klasse',
      type: 'string',
    },
    {
      getUniqueValue: (data) => ({ uniqueValue: data.gradeLevel }),
      label: 'Stufe',
      type: 'number',
    },
    {
      getUniqueValue: (data) =>
        data.educationTracks.map((track) => ({ uniqueValue: track })),
      label: 'Schultyp',
      type: 'string',
    },
  ])

export const GroupTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/classgroups',
  })

  const searchParams = useSearch({
    from: '/_authenticated/classgroups',
  })

  const sorting: SortingState = searchParams.sort
    ? searchParams.sort
    : EMPTY_SORTING_STATE

  const activeSchoolYear = useActiveSchoolYear()

  const { data: classGroups = [], isLoading: classGroupsIsLoading } =
    useClassGroups(activeSchoolYear.schoolYearId)

  const classGroupIds = useMemo(
    () => classGroups.map((group) => group.id),
    [classGroups]
  )

  const { data: studentSemesters = [] } = useLiveQuery({
    query: (q) => {
      if (classGroupIds.length === 0) {
        return null
      }

      return q
        .from({ studentSemester: studentSemesterCollection })
        .where(({ studentSemester }) =>
          and(
            inArray(studentSemester.classGroupId, classGroupIds),
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
          )
        )
        .select(({ studentSemester }) => ({
          classGroupId: studentSemester.classGroupId,
          educationTrack: studentSemester.config.educationTrack,
        }))
    },
  })

  const educationTracksByGroupId = useMemo(() => {
    const map = new Map<ClassGroup['id'], Set<EducationTrack>>()

    studentSemesters.forEach((studentSemester) => {
      const groupId = studentSemester.classGroupId
      if (!groupId) {
        return
      }

      map.getOrInsert(groupId, new Set()).add(studentSemester.educationTrack)
    })

    return map
  }, [studentSemesters])

  const data = useMemo(
    () =>
      classGroups.map((group) => {
        return {
          displayName: createClassGroupDisplayName({
            gradeLevel: group.gradeLevel,
            index: group.index,
          }),
          educationTracks: Array.from(
            educationTracksByGroupId.get(group.id) || []
          ),
          gradeLevel: group.gradeLevel,
          id: group.id,
        } satisfies ClassGroupTableData
      }),
    [classGroups, educationTracksByGroupId]
  )

  // BUG in tanstack-db
  // we use studentSemesterCollection in table cell to count students per class group and semester,
  // but if you leave the student tab of the sheet, the studentSemesterCollection get carbage collected
  // if this dont happen anymore, we can remove this useLiveQuery
  useLiveQuery({
    query: (q) => {
      return q
        .from({ studentSemester: studentSemesterCollection })
        .where(({ studentSemester }) =>
          eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .select(({ studentSemester }) => ({
          id: studentSemester.semesterId,
        }))
    },
  })

  const isLoading = classGroupsIsLoading

  if (!isLoading && data.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiUserBold />
          </Empty.Icon>
          <Empty.Title>Keine Klassen gefunden</Empty.Title>
          <Empty.Description>
            Es wurden noch keine Klassen angelegt. Fügen Sie die erste Klasse
            hinzu, um mit der Verwaltung zu beginnen.
          </Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button variant="primary" onClick={createNewClassGroup}>
            Erste Klasse für dieses Schuljahr erstellen
          </Button>
        </Empty.Content>
      </Empty.Root>
    )
  }

  return (
    <DataTable
      columns={columns}
      tableFilterItems={classGroupTableFilterItems}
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
      enableSelection
      data={data}
      onSortingChange={(newSort) => {
        navigate({
          search: (prev) => ({ ...prev, sort: newSort }),
        })
      }}
      isLoading={isLoading}
    >
      {({ selectedRows, table }) => {
        return (
          <BulkActionBar.Root table={table} selectedRows={selectedRows}>
            <BulkActionBar.Delete
              onClick={() => {
                showAlertDialog({
                  description: `Sind Sie sicher, dass Sie diese ${selectedRows.length} Klassen löschen möchten?`,
                  onConfirm: async () => {
                    await classGroupCollection.delete(
                      selectedRows.map((r) => r.id)
                    )
                    table.resetRowSelection()
                  },
                  title: 'Klasse löschen',
                })
              }}
            />
          </BulkActionBar.Root>
        )
      }}
    </DataTable>
  )
}
