import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import type { Semester } from '@repo/api/library/entites/semester/semester.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { DatePicker } from '@repo/ui/components/forms/inputs/date-picker.js'
import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { Toggle } from 'radix-ui'
import { useEffect, useState } from 'react'
import { PiLinkBold } from 'react-icons/pi'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { shallowArray } from '@/lib/shallow-array.js'
import { Heading } from '../../parts/header.jsx'
import {
  DeselectAllButton,
  SelectAllButton,
} from '../../parts/toolbar-items.jsx'
import {
  useImporterStore,
  useIncludeEntityInExport,
  useSetAllIncludeInExport,
  useSetSearchbarValue,
  useUpdateEntityOverrides,
} from '../../store/store.jsx'
import type { ImporterStudentResult } from '../../store/types.js'

interface TableData {
  id: string
  firstName: string
  lastName: string
  dateOfBirth: string | null
  semesters: ImporterStudentResult['semesters']
  classGroupDisplayName: string
  includeInExport: boolean
  sourceId: string
  targetId: ImporterStudentResult['targetId']
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const ClassGroupPicker = ({ data }: { data: TableData }) => {
  const updateEntityOverrides = useUpdateEntityOverrides()
  const classGroups = useImporterStore(
    (state) =>
      state.getEffectiveClassGroups().map((cg) => ({
        label: createClassGroupDisplayName(cg),
        value: cg.id,
      })),
    shallowArray
  )
  const semesters = useImporterStore(
    (state) => state.existing?.semesters ?? [],
    shallowArray
  )
  const fallback = useImporterStore((state) => state.fallbacks.educationTrack)
  const existingSemesters = useImporterStore(
    (state) =>
      state.existing?.studentSemesters.filter(
        (item) => item.studentId === data.targetId
      ) ?? [],
    shallowArray
  )
  const [single, setSingle] = useState(
    () =>
      new Set(
        semesters.map(
          ({ id }) =>
            data.semesters.find((semester) => semester.semesterId === id)
              ?.classGroupId ?? null
        )
      ).size > 1
  )
  if (!fallback) {
    throw new Error(
      'Education track fallback is not set in the importer store.'
    )
  }
  const semesterValues = semesters.map(
    ({ id }) =>
      data.semesters.find((semester) => semester.semesterId === id) ?? {
        classGroupId: null,
        educationTrack:
          existingSemesters.find((semester) => semester.semesterId === id)
            ?.educationTrack ?? fallback,
        semesterId: id,
      }
  )

  const update = (semesterId: Semester['id'] | null, value: string) => {
    updateEntityOverrides({
      batch: [
        {
          entityId: data.sourceId,
          overrides: {
            semesters: semesterValues.flatMap((semester) => {
              const selected =
                semesterId === null || semester.semesterId === semesterId
              const alreadyPresent = data.semesters.some(
                (item) => item.semesterId === semester.semesterId
              )
              if (!alreadyPresent && (!selected || !value)) {
                return []
              }
              return [
                {
                  ...semester,
                  classGroupId: selected
                    ? (value as ClassGroup['id']) || null
                    : semester.classGroupId,
                },
              ]
            }),
          },
        },
      ],
      entityKey: 'students',
    })
  }

  return (
    <div className="flex gap-2">
      <Toggle.Root
        pressed={single}
        onPressedChange={setSingle}
        aria-label="Klassen pro Halbjahr getrennt bearbeiten"
        className="inline-flex h-fit cursor-pointer items-center rounded-sm border border-gray-300 bg-gray-100 p-1 data-[state=on]:border-brand-500 data-[state=on]:bg-brand-500 data-[state=on]:text-white"
      >
        <PiLinkBold />
      </Toggle.Root>
      <div className="flex flex-col gap-2">
        {single ? (
          semesterValues.map((semester, index) => (
            <div key={semester.semesterId}>
              <div className="mb-1 text-xs font-medium text-gray-600">
                {index + 1}. Halbjahr
              </div>
              <Picker
                options={classGroups}
                value={semester.classGroupId || ''}
                required={false}
                onChange={(value) => update(semester.semesterId, value || '')}
              />
            </div>
          ))
        ) : (
          <Picker
            options={classGroups}
            value={
              semesterValues.every(
                (semester) =>
                  semester.classGroupId === semesterValues[0]?.classGroupId
              )
                ? semesterValues[0]?.classGroupId || ''
                : ''
            }
            placeholder="Klasse auswählen"
            required={false}
            onChange={(value) => update(null, value || '')}
          />
        )}
      </div>
    </div>
  )
}

const columns = [
  columnHelper.accessor('firstName', {
    cell: (info) => info.getValue(),
    header: 'Vorname',
  }),
  columnHelper.accessor('lastName', {
    cell: (info) => info.getValue(),
    header: 'Nachname',
  }),
  columnHelper.accessor('classGroupDisplayName', {
    cell: (info) => {
      return <ClassGroupPicker data={info.row.original} />
    },
    header: 'Klasse',
    size: 120,
  }),
  columnHelper.accessor('dateOfBirth', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      const dateOfBirth = info.getValue()

      return (
        <DatePicker
          value={dateOfBirth || ''}
          onChange={(value) => {
            updateEntityOverrides({
              batch: [
                {
                  entityId: info.row.original.sourceId,
                  overrides: {
                    dateOfBirth: value || null,
                  },
                },
              ],
              entityKey: 'students',
            })
          }}
        />
      )
    },
    header: 'Geburtsdatum',
    size: 200,
  }),
  columnHelper.accessor('includeInExport', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      return (
        <Switch
          value={info.getValue()}
          onChange={(isChecked) => {
            updateEntityOverrides({
              batch: [
                {
                  entityId: info.row.original.sourceId,
                  overrides: { includeInExport: isChecked },
                },
              ],
              entityKey: 'students',
            })
          }}
        />
      )
    },
    enableSorting: false,
    header: 'Importieren',
    size: 120,
  }),
]

export const StudentSelector = () => {
  const includeEntityInExport = useIncludeEntityInExport()
  const setAllIncludeInExport = useSetAllIncludeInExport()
  const tableData: TableData[] = useImporterStore((state) => {
    const postImportClassGroups = state.getEffectiveClassGroups()
    const postImportClassGroupMap = new Map(
      postImportClassGroups.map((cg) => [cg.id, cg]) || []
    )

    const students = state
      .getStudents()
      .filter((t) => t.includeInImport === true)

    return students.map((student) => {
      const classGroupDisplayName = student.semesters
        .flatMap((semester) => {
          const group = semester.classGroupId
            ? postImportClassGroupMap.get(semester.classGroupId)
            : undefined
          return group ? [createClassGroupDisplayName(group)] : []
        })
        .join(', ')

      return {
        classGroupDisplayName,
        dateOfBirth: student.dateOfBirth || null,
        firstName: student.firstName,
        id: student.sourceId,
        includeInExport: student.includeInExport,
        lastName: student.lastName,
        semesters: student.semesters,
        sourceId: student.sourceId,
        targetId: student.targetId,
      } satisfies TableData
    })
  }, shallowArray)

  useEffect(() => {
    includeEntityInExport('students', true)
  }, [includeEntityInExport])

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
            <Heading.Title>Schüler auswählen</Heading.Title>
            <Heading.Description>
              Wähle aus, welche Schüler importiert werden sollen und passe die
              Daten an.
            </Heading.Description>
          </div>
        </Heading.Items>
        <Heading.Items />
      </Heading.Root>
      <DataTable
        columns={columns}
        data={tableData}
        tableFilterItems={[]}
        searchBarValue={searchbarValue}
        onSearchBarValueChange={(v) => setSearchbarValue('students', v)}
        renderMenuItems={() => (
          <>
            <DeselectAllButton
              onClick={() => setAllIncludeInExport('students', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInExport('students', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
