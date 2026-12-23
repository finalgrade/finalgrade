import {
  EDUCATION_TRACK_DISPLAY_NAMES,
  type EducationTrack,
} from '@repo/api/library/entites/settings/education-tracks.js'
import type { Student } from '@repo/api/library/entites/student/student.js'
import { createStudentSemesterId } from '@repo/api/library/entites/student-semester/student-semester.js'
import { DEFAULT_STUDENT_SEMESTER_CONFIG } from '@repo/api/library/entites/student-semester/student-semester-config.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { showAlertDialog } from '@repo/ui/components/alert-dialog/index.js'
import { Badge } from '@repo/ui/components/badge.jsx'
import { Button } from '@repo/ui/components/button.js'
import { Empty } from '@repo/ui/components/empty.js'
import { eq, inArray, useLiveQuery } from '@tanstack/react-db'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { SortingState } from '@tanstack/react-table'
import React, { useMemo } from 'react'
import {
  PiBookOpenBold,
  PiCalendarBlankBold,
  PiGearBold,
  PiGraduationCap,
  PiPencilSimpleLine,
  PiUserBold,
  PiUserCircleBold,
} from 'react-icons/pi'
import { first, unique } from 'remeda'
import { classGroupCollection } from '@/api/db/class-group.js'
import { studentCollection } from '@/api/db/student.js'
import {
  createStudentSemesterTransaction,
  studentSemesterCollection,
} from '@/api/db/student-semester.js'
import { useActiveSchoolYear } from '@/api/queries.js'
import { BulkActionBar } from '@/components/data-table/bulk-actions-bar/index.js'
import { createDataTableFilterItems } from '@/components/data-table/data-table-filter/index.js'
import { fuzzySort } from '@/components/data-table/helper.js'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
} from '@/components/data-table/index.js'
import { EMPTY_SORTING_STATE } from '@/components/data-table/types.js'
import { formatDate } from '@/lib/date.js'
import {
  searchBarValueToSearchParams,
  searchParamsToSearchBarValue,
} from '@/lib/router-helper.js'
import {
  createNewStudent,
  useEditStudentSheet,
} from './sheets/edit-student-sheet/use-edit-student-sheet.js'

interface StudentTableData {
  id: Student['id']
  firstName: string
  lastName: string
  gradeLevel: number | null
  classGroupDisplayNames: string[]
  birthDate: string
  educationTracks: string[]
}

const columnHelper = createColumnHelper<DataTableFeatures, StudentTableData>()

const columns = [
  columnHelper.accessor('firstName', {
    cell: (info) => info.getValue(),
    header: () => 'Vorname',
    meta: {
      headerIcon: <PiUserBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('lastName', {
    cell: (info) => info.getValue(),
    header: () => 'Nachname',
    meta: {
      headerIcon: <PiUserCircleBold />,
    },
    size: 1,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('gradeLevel', {
    cell: (info) => {
      return info.getValue()?.toString().padStart(2, '0') || ''
    },
    header: () => 'Stufe',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('classGroupDisplayNames', {
    cell: (info) => {
      return info.getValue().join(' | ')
    },
    header: () => 'Klasse',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
    size: 80,
    sortFn: fuzzySort,
  }),
  columnHelper.accessor('educationTracks', {
    cell: (info) => {
      const tracks = info.getValue()
      return tracks?.map((track) => (
        <Badge colorMode="gray" key={track} className="mr-1 last:mr-0">
          {track}
        </Badge>
      ))
    },
    header: () => 'Bildungsgang',
    meta: {
      headerIcon: <PiBookOpenBold />,
    },
  }),
  columnHelper.accessor('birthDate', {
    cell: (info) => {
      const date = info.getValue()
      if (!date) {
        return ''
      }
      return formatDate(new Date(date))
    },
    header: () => 'Geburtsdatum',
    meta: {
      headerIcon: <PiCalendarBlankBold />,
    },
    size: 120,
    sortFn: fuzzySort,
  }),
  columnHelper.display({
    cell: (info) => {
      const student = info.row.original
      return (
        <div className="flex w-full justify-end">
          <button
            type="button"
            onClick={() => {
              useEditStudentSheet.open({
                mode: 'update',
                studentId: student.id,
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

const studentTableFilterItems = createDataTableFilterItems<StudentTableData>([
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
    getUniqueValue: (data) => ({
      uniqueValue: data.classGroupDisplayNames.join(', '),
    }),
    label: 'Klasse',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({
      uniqueValue: data.educationTracks.join(', '),
    }),
    label: 'Bildungsgang',
    type: 'string',
  },
  {
    getUniqueValue: (data) => ({ uniqueValue: data.gradeLevel || 0 }),
    label: 'Stufe',
    type: 'number',
  },
  {
    getUniqueValue: (data) => ({
      uniqueValue: new Date(data.birthDate).getFullYear(),
    }),
    label: 'Geburtsjahr',
    sortOrder: 'desc',
    type: 'number',
  },
])

export const StudentTable: React.FC = () => {
  const navigate = useNavigate({
    from: '/students',
  })

  const searchParams = useSearch({
    from: '/_authenticated/students',
  })

  const sorting: SortingState = searchParams.sort
    ? searchParams.sort
    : EMPTY_SORTING_STATE

  const activeSchoolYear = useActiveSchoolYear()

  const { data: students = [], isLoading: studentsIsLoading } = useLiveQuery({
    query: (q) =>
      q.from({ s: studentCollection }).orderBy(({ s }) => s.lastName, 'asc'),
  })

  const { data: studentSemesters = [], isLoading: studentSemestersIsLoading } =
    useLiveQuery({
      query: (q) => {
        const studentIds = students.map((s) => s.id).sort()
        if (studentIds.length === 0) {
          return
        }

        return q
          .from({ studentSemester: studentSemesterCollection })
          .innerJoin(
            {
              classGroup: classGroupCollection,
            },
            ({ studentSemester, classGroup }) =>
              eq(studentSemester.classGroupId, classGroup.id)
          )
          .where(({ studentSemester }) =>
            eq(studentSemester.schoolYearId, activeSchoolYear.schoolYearId)
          )
          .where(({ classGroup }) =>
            eq(classGroup.schoolYearId, activeSchoolYear.schoolYearId)
          )
          .where(({ studentSemester }) =>
            inArray(studentSemester.studentId, studentIds)
          )
      },
    })

  const data = useMemo(
    () =>
      students.map((student) => {
        const studentSemestersOfStudent = studentSemesters.filter(
          (ss) => ss.studentSemester.studentId === student.id
        )

        const classGroups = studentSemestersOfStudent.flatMap(
          (ss) => ss.classGroup || []
        )

        const educationTracks = unique(
          studentSemestersOfStudent
            .map((ss) => ss.studentSemester.config.educationTrack)
            .filter((track): track is EducationTrack => track !== null)
        ).map((track) => EDUCATION_TRACK_DISPLAY_NAMES[track])

        return {
          birthDate: student.birthDate || '',
          classGroupDisplayNames: unique(
            classGroups.map((classGroup) =>
              createClassGroupDisplayName({
                gradeLevel: classGroup.gradeLevel,
                index: classGroup.index,
              })
            )
          ),
          educationTracks,
          firstName: student.firstName,
          gradeLevel: first(classGroups)?.gradeLevel || null,
          id: student.id,
          lastName: student.lastName,
        } satisfies StudentTableData
      }),
    [students, studentSemesters]
  )

  const handleChangeEducationTrack = async ({
    studentIds,
    newEducationTrack,
  }: {
    studentIds: Student['id'][]
    newEducationTrack: EducationTrack
  }) => {
    const studentSemesterTx = createStudentSemesterTransaction()

    const upsertEducationTrackTx = studentSemesterTx.mutate(() => {
      studentIds.forEach((studentId) => {
        activeSchoolYear.semesters.forEach((semester) => {
          const studentSemesterId = createStudentSemesterId({
            semesterId: semester.id,
            studentId,
          })

          if (studentSemesterCollection.has(studentSemesterId)) {
            studentSemesterCollection.update(studentSemesterId, (prev) => {
              prev.config.educationTrack = newEducationTrack
            })
            return
          }

          studentSemesterCollection.insert({
            classGroupId: null,
            config: {
              ...DEFAULT_STUDENT_SEMESTER_CONFIG,
              educationTrack: newEducationTrack,
            },
            id: studentSemesterId,
            schoolYearId: activeSchoolYear.schoolYearId,
            semesterId: semester.id,
            studentId,
          })
        })
      })
    })

    await upsertEducationTrackTx.commit()
    await upsertEducationTrackTx.when('settled')
  }

  const isLoading = studentsIsLoading || studentSemestersIsLoading

  if (!isLoading && data.length === 0) {
    return (
      <Empty.Root>
        <Empty.Header>
          <Empty.Icon>
            <PiUserBold />
          </Empty.Icon>
          <Empty.Title>Keine Schüler gefunden</Empty.Title>
          <Empty.Description>
            Es wurden noch keine Schüler angelegt. Fügen Sie den ersten Schüler
            hinzu, um mit der Verwaltung zu beginnen.
          </Empty.Description>
        </Empty.Header>
        <Empty.Content>
          <Button variant="primary" onClick={createNewStudent}>
            Ersten Schüler erstellen
          </Button>
        </Empty.Content>
      </Empty.Root>
    )
  }

  return (
    <DataTable
      columns={columns}
      tableFilterItems={studentTableFilterItems}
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
            {activeSchoolYear.semester &&
              activeSchoolYear.semester.settings.educationTracks.length > 1 && (
                <BulkActionBar.Actions>
                  <BulkActionBar.ActionItemSelect
                    options={
                      activeSchoolYear.semester.settings.educationTracks.map(
                        (track) => ({
                          label: EDUCATION_TRACK_DISPLAY_NAMES[track],
                          value: track,
                        })
                      ) || []
                    }
                    icon={<PiGraduationCap />}
                    onSelect={(value) => {
                      showAlertDialog({
                        description: `Bildungsgang von ${selectedRows.length} Schüler ändern?`,
                        onConfirm: async () => {
                          handleChangeEducationTrack({
                            newEducationTrack: value as EducationTrack,
                            studentIds: selectedRows.map((r) => r.id),
                          })

                          table.resetRowSelection()
                        },
                        title: 'Bildungsgang ändern',
                      })
                    }}
                  />
                </BulkActionBar.Actions>
              )}

            <BulkActionBar.Delete
              onClick={() => {
                showAlertDialog({
                  description: `Sind Sie sicher, dass Sie diese ${selectedRows.length} Schüler löschen möchten?`,
                  onConfirm: async () => {
                    await studentCollection.delete(
                      selectedRows.map((r) => r.id)
                    )
                    table.resetRowSelection()
                  },
                  title: 'Schüler löschen',
                })
              }}
            />
          </BulkActionBar.Root>
        )
      }}
    </DataTable>
  )
}
