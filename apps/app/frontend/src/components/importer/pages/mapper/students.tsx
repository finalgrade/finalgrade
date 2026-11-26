import type { Student } from '@repo/api/library/entites/student/student.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { shortenHumanFirstName } from '@repo/api/library/services/document/human-name-helper.js'
import type { SourceClassGroupId } from '@repo/api/library/services/import/importer/types.js'
import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { type FC, useMemo } from 'react'
import { unique } from 'remeda'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { useEffectOnIdle } from '@/hooks/use-effect-idle.js'
import { shallowArray } from '@/lib/shallow-array.js'
import { arrowColumn } from '../../helper/shared-columns.jsx'
import { Heading } from '../../parts/header.jsx'
import {
  DeselectAllButton,
  SelectAllButton,
  ToggleShowMatches,
} from '../../parts/toolbar-items.jsx'
import {
  useImporterStore,
  useRunStudentMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateEntityMapping,
} from '../../store/store.jsx'

export type StudentMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string
  gradeLevel: number
  classGroupDisplayName: string
  targetId: Student['id'] | null
  targetLabel: string
  existingStudents: { label: string; value: Student['id'] }[]
  includeImportValue: boolean
  includeImportLabel: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('firstName', {
    cell: (info) => info.getValue(),
    header: 'Vorname',
  }),
  columnHelper.accessor('lastName', {
    cell: (info) => info.getValue(),
    header: 'Nachname',
  }),
  columnHelper.accessor('dateOfBirth', {
    cell: (info) => info.getValue(),
    header: 'Geburtsdatum',
  }),
  columnHelper.accessor('gradeLevel', {
    cell: (info) => info.getValue(),
    header: 'Stufe',
    size: 120,
  }),
  columnHelper.accessor('classGroupDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Klasse',
    size: 120,
  }),
  arrowColumn,
  columnHelper.accessor('targetLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const data = info.row.original

      return (
        <Picker
          className="min-w-30"
          options={data.existingStudents}
          placeholder="Keine"
          value={data.targetId ?? ''}
          onChange={(newId) => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'students',
              input: { targetId: newId || null },
            })
          }}
          required={false}
        />
      )
    },
    header: 'Identität',
    size: 2,
  }),
  columnHelper.accessor('includeImportLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const data = info.row.original

      return (
        <Switch
          value={data.includeImportValue}
          onChange={() => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'students',
              input: {
                includeInImport: !data.includeImportValue,
              },
            })
          }}
        />
      )
    },
    enableSorting: false,
    header: 'Berücksichtigen',
    size: 120,
  }),
]

export const StudentMapper: FC<StudentMapperProps> = () => {
  const runStudentMapper = useRunStudentMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()

  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.students
  )

  const existingStudentData = useImporterStore(
    (state) => ({
      classGroups: state.existing?.classGroups,
      studentSemesters: state.existing?.studentSemesters,
      students: state.existing?.students,
    }),
    shallow
  )

  const existingStudents = useMemo(() => {
    const existingClassGroupMap = new Map(
      existingStudentData.classGroups?.map((classGroup) => [
        classGroup.id,
        classGroup,
      ]) || []
    )

    const existingClassGroupsByStudent = new Map<Student['id'], string[]>()

    existingStudentData.studentSemesters?.forEach((semester) => {
      const classGroup = semester.classGroupId
        ? existingClassGroupMap.get(semester.classGroupId)
        : null

      if (!classGroup) {
        return
      }

      const classGroups =
        existingClassGroupsByStudent.get(semester.studentId) ?? []

      classGroups.push(
        createClassGroupDisplayName({
          gradeLevel: classGroup.gradeLevel,
          index: classGroup.index,
        })
      )

      existingClassGroupsByStudent.set(semester.studentId, classGroups)
    })

    return (
      existingStudentData.students?.map((student) => {
        const classGroupDisplayName = unique(
          existingClassGroupsByStudent.get(student.id) ?? []
        ).join(', ')

        const classGroupSuffix = classGroupDisplayName
          ? ` (${classGroupDisplayName})`
          : ''

        return {
          label: `${student.firstName} ${student.lastName}${classGroupSuffix}`,
          value: student.id,
        }
      }) ?? []
    )
  }, [existingStudentData])
  const data = useImporterStore((state) => {
    const sourceClassGroupMap = state.entities.classGroups.raw

    const existingStudentMap = new Map(
      state.existing?.students.map((s) => [s.id, s]) || []
    )

    const sourceClassGroupByStudent = new Map<string, SourceClassGroupId>()

    state.studentSemesters.forEach((semester) => {
      if (
        semester.classGroupId &&
        !sourceClassGroupByStudent.has(semester.studentId)
      ) {
        sourceClassGroupByStudent.set(semester.studentId, semester.classGroupId)
      }
    })

    return state
      .getStudents()
      .filter((s) => showMatched || s.targetId === null)
      .map((s) => {
        const sourceClassGroupId = sourceClassGroupByStudent.get(s.sourceId)
        const classGroup = sourceClassGroupId
          ? sourceClassGroupMap.get(sourceClassGroupId)
          : null

        const existingStudent = s.targetId
          ? existingStudentMap.get(s.targetId)
          : null

        return {
          classGroupDisplayName: classGroup
            ? createClassGroupDisplayName({
                gradeLevel: classGroup.gradeLevel,
                index: classGroup.index,
              })
            : '',
          dateOfBirth: s.dateOfBirth || '',
          existingStudents,
          firstName: s.firstName,
          gradeLevel: classGroup?.gradeLevel || 0,
          id: s.sourceId,
          includeImportLabel: s.includeInImport ? 'Ja' : 'Nein',
          includeImportValue: s.includeInImport,
          lastName: s.lastName,
          targetId: s.targetId,
          targetLabel: !existingStudent
            ? ''
            : `${shortenHumanFirstName(
                existingStudent.firstName
              )} ${existingStudent.lastName}`,
        } satisfies TableData
      })
  }, shallowArray)

  useEffectOnIdle(() => {
    runStudentMapper()
  }, [runStudentMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.students,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Schüler</Heading.Title>
            <Heading.Description>
              Ordne den importierten Schülern ihre bestehenden Identitäten zu.
            </Heading.Description>
          </div>
        </Heading.Items>
        <Heading.Items />
      </Heading.Root>

      <DataTable
        columns={columns}
        data={data}
        tableFilterItems={[]}
        searchBarValue={searchbarValue}
        onSearchBarValueChange={(v) => setSearchbarValue('students', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('students', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('students', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('students', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
