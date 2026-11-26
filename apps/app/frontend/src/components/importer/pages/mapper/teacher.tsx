import type { Teacher } from '@repo/api/library/entites/teacher/teacher.js'
import { shortenHumanFirstName } from '@repo/api/library/services/document/human-name-helper.js'
import { Picker } from '@repo/ui/components/forms/inputs/picker.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import type { FC } from 'react'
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
  useRunTeacherMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateEntityMapping,
} from '../../store/store.jsx'

export type TeacherMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: string
  firstName: string
  lastName: string
  alias: string
  targetId: Teacher['id'] | null
  targetLabel: string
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
  columnHelper.accessor('alias', {
    cell: (info) => info.getValue(),
    header: 'alias',
  }),
  arrowColumn,
  columnHelper.accessor('targetLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const existingTeachers = useImporterStore((state) => {
        return (
          state.existing?.teachers.map((teacher) => ({
            label: `${shortenHumanFirstName(teacher.firstName)} ${teacher.lastName}`,
            value: teacher.id,
          })) ?? []
        )
      }, shallowArray)

      const data = info.row.original

      return (
        <Picker
          className="min-w-30"
          options={existingTeachers}
          placeholder="Keine"
          value={data.targetId ?? ''}
          onChange={(newId) => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'teachers',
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
              entityKey: 'teachers',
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

export const TeacherMapper: FC<TeacherMapperProps> = () => {
  const runTeacherMapper = useRunTeacherMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()
  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.teachers
  )
  const data = useImporterStore((state) => {
    const existingTeacherMap = new Map(
      state.existing?.teachers.map((s) => [s.id, s]) || []
    )

    return state
      .getTeachers()
      .filter((s) => showMatched || s.targetId === null)
      .map((s) => {
        const existingTeacher =
          existingTeacherMap.get(s.targetId || ('' as Teacher['id'])) || null

        return {
          alias: s.alias.join(', '),
          firstName: s.firstName,
          id: s.sourceId,
          includeImportLabel: s.includeInImport ? 'Ja' : 'Nein',
          includeImportValue: s.includeInImport,
          lastName: s.lastName,
          targetId: s.targetId,
          targetLabel: !existingTeacher
            ? ''
            : `${shortenHumanFirstName(
                existingTeacher.firstName
              )} ${existingTeacher.lastName}`,
        } satisfies TableData
      })
  }, shallowArray)

  useEffectOnIdle(() => {
    runTeacherMapper()
  }, [runTeacherMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.teachers,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Lehrer</Heading.Title>
            <Heading.Description>
              Ordne den importierten Lehrern ihre bestehenden Identitäten zu.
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
        onSearchBarValueChange={(v) => setSearchbarValue('teachers', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('teachers', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('teachers', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('teachers', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
