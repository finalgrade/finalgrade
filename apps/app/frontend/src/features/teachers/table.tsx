import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import type { SubjectOutput } from '@repo/api/library/services/subjects/dto/output.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Button } from '@repo/ui/components/button.js'
import { Empty } from '@repo/ui/components/empty.js'
import type { Saluation } from '@repo/utils'
import { eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { SortingState } from '@tanstack/react-table'
import React, { useMemo } from 'react'
import {
  PiBookOpenBold,
  PiGearBold,
  PiGraduationCapBold,
  PiIdentificationBadgeBold,
  PiPencilSimpleLine,
  PiUserBold,
  PiUserCircleBold,
} from 'react-icons/pi'
import { unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { classGroupTeacherCollection } from '@/api/db/classgroup-teacher.js'
import { teacherCollection } from '@/api/db/teacher.js'
import { useActiveSchoolYear, useSubjects } from '@/api/queries.js'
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
import { salutationOptions } from './sheets/edit-teacher-sheet/index.js'
import {
  createNewTeacher,
  useEditTeacherSheet,
} from './sheets/edit-teacher-sheet/use-edit-teacher-sheet.js'

interface TeacherTableItem {
  id: Teacher['id']
  firstName: string
  lastName: string
  alias: string[]
  subjectDisplayNames: string[]
  salutation: Saluation
  academicTitle: string
  classGroupDisplayNames: string[]
  classGroupDisplayNameValue: string
  classGroupGradeLevels: GradeLevel[]
  classGroupGradeLevelValue: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TeacherTableItem>()

const columns = [
  columnHelper.accessor('salutation', {
    cell: (info) => {
      const value = info.getValue()
      return salutationOptions.find((o) => o.value === value)?.label || value
    },
    header: () => 'Anrede',
    meta: {
      headerIcon: <PiIdentificationBadgeBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('academicTitle', {
    cell: (info) => info.getValue(),
    header: () => 'Titel',
    meta: {
      headerIcon: <PiGraduationCapBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('firstName', {
    cell: (info) => info.getValue(),
    header: () => 'Vorname',
    meta: {
      headerIcon: <PiUserBold />,
    },
    size: 2,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('lastName', {
    cell: (info) => info.getValue(),
    header: () => 'Nachname',
    meta: {
      headerIcon: <PiUserCircleBold />,
    },
    size: 2,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('subjectDisplayNames', {
    cell: (info) => {
      const subjects = info.row.original.subjectDisplayNames.sort()

      return subjects.join(', ')
    },
    enableSorting: false,
    header: () => 'Fächer',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 3,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('classGroupDisplayNameValue', {
    cell: (info) => info.getValue(),
    header: () => 'Klasse',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('classGroupGradeLevelValue', {
    cell: (info) => {
      const value = info.getValue()
      if (!value) {
        return ''
      }

      return value.padStart(2, '0')
    },
    header: () => 'Stufe',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.display({
    cell: (info) => {
      const teacher = info.row.original
      return (
        <div className="flex w-full justify-end">
          <button
            type="button"
            onClick={() => {
              useEditTeacherSheet.open({
                tabId: 'general',
                teacherId: teacher.id,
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

const teacherTableFilterItems = createDataTableFilterItems<TeacherTableItem>([
  {
    getUniqueValue: (data) => ({ uniqueValue: data.firstName }),
    label: 'Vorname',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({ uniqueValue: data.lastName }),
    label: 'Nachname',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({ uniqueValue: data.salutation }),
    label: 'Anrede',
    type: 'string',
  },
  {
    getUniqueValue: (data) =>
      data.subjectDisplayNames.map((name) => ({ uniqueValue: name })),
    label: 'Fach',
    type: 'string',
  },
  {
    getUniqueValue: (data) =>
      data.classGroupDisplayNames.map((name) => ({ uniqueValue: name })),
    label: 'Klasse',
    type: 'string',
  },
  {
    getUniqueValue: (data) =>
      data.classGroupGradeLevels.map((gradeLevel) => ({
        uniqueValue: gradeLevel.toString(),
      })),
    label: 'Stufe',
    type: 'string',
  },
])

export const TeacherTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/teachers',
  })

  const searchParams = useSearch({
    from: '/_authenticated/teachers',
  })

  const sorting: SortingState = searchParams.sort
    ? searchParams.sort
    : EMPTY_SORTING_STATE

  const activeSchoolYear = useActiveSchoolYear()

  const { data: teachers = [], isReady } = useLiveQuery((q) =>
    q.from({ t: teacherCollection }).orderBy(({ t }) => t.lastName, 'asc')
  )

  const teacherIds = teachers.map((t) => t.id).sort()

  const { data: classGroupTeachers = [] } = useLiveQuery({
    query: (q) => {
      if (teacherIds.length === 0) {
        return
      }

      return q
        .from({ classGroupTeacher: classGroupTeacherCollection })
        .innerJoin(
          {
            classGroup: classGroupCollection,
          },
          ({ classGroupTeacher, classGroup }) =>
            eq(classGroupTeacher.classGroupId, classGroup.id)
        )
        .where(({ classGroupTeacher }) =>
          eq(classGroupTeacher.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .where(({ classGroup }) =>
          eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
        )
        .where(({ classGroupTeacher }) =>
          inArray(classGroupTeacher.teacherId, teacherIds)
        )
    },
  })

  const { data: subjects = [] } = useSubjects()

  const subjectMap = useMemo(() => {
    const map = new Map<SubjectOutput['id'], string>()
    subjects.forEach((s) => {
      map.set(s.subject.id, s.subject.displayName)
    })
    return map
  }, [subjects])

  const data = useMemo(
    () =>
      teachers.map((teacher) => {
        const memberships = classGroupTeachers.filter(
          (sm) => sm.classGroupTeacher.teacherId === teacher.id
        )

        const classGroupGradeLevels = unique(
          memberships.map(({ classGroup }) => classGroup.gradeLevel)
        ).sort()

        const classGroupDisplayNames = unique(
          memberships.map(({ classGroup }) =>
            createClassGroupDisplayName({
              gradeLevel: classGroup.gradeLevel,
              index: classGroup.index,
            })
          )
        ).sort()

        return {
          academicTitle: teacher.academicTitle,
          alias: teacher.alias,
          classGroupDisplayNames,
          classGroupDisplayNameValue: classGroupDisplayNames.join(', '),
          classGroupGradeLevels,
          classGroupGradeLevelValue: classGroupGradeLevels.join(', '),
          firstName: teacher.firstName,
          id: teacher.id,
          lastName: teacher.lastName,
          salutation: teacher.salutation,
          subjectDisplayNames: teacher.subjectIds
            .map((s) => subjectMap.get(s) || '')
            .sort(),
        } satisfies TeacherTableItem
      }),
    [teachers, classGroupTeachers, subjectMap]
  )

  if (isReady && data.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiIdentificationBadgeBold />
          </Empty.Icon>
          <Empty.Title>Keine Lehrer gefunden</Empty.Title>
          <Empty.Description>
            Es wurden noch keine Lehrer angelegt. Fügen Sie die erste Lehrkraft
            hinzu, um loszulegen.
          </Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button variant="primary" onClick={() => createNewTeacher()}>
            Ersten Lehrer erstellen
          </Button>
        </Empty.Content>
      </Empty.Root>
    )
  }

  return (
    <DataTable
      columns={columns}
      tableFilterItems={teacherTableFilterItems}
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
    >
      {({ selectedRows, table }) => {
        return (
          <BulkActionBar.Root table={table} selectedRows={selectedRows}>
            <BulkActionBar.Delete
              onClick={() => {
                showAlertDialog({
                  description: `Sind Sie sicher, dass Sie diese ${selectedRows.length} Lehrer löschen möchten?`,
                  onConfirm: async () => {
                    await teacherCollection.delete(
                      selectedRows.map((r) => r.id)
                    )
                    table.resetRowSelection()
                  },
                  title: 'Lehrer löschen',
                })
              }}
            />
          </BulkActionBar.Root>
        )
      }}
    </DataTable>
  )
}
