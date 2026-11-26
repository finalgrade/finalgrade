import type { Subject } from '@repo/api/library/entites/subject/subject.js'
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
  useRunSubjectMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateEntityMapping,
} from '../../store/store.jsx'

export type SubjectMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: string
  displayName: string
  targetId: Subject['id'] | null
  targetLabel: string
  includeImportValue: boolean
  includeImportLabel: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('displayName', {
    cell: (info) => info.getValue(),
    header: 'Name',
  }),
  arrowColumn,
  columnHelper.accessor('targetLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const existingSubjects = useImporterStore((state) => {
        return (
          state.existing?.subjects.map((subject) => ({
            label: subject.displayName,
            value: subject.id,
          })) ?? []
        )
      }, shallowArray)

      const data = info.row.original

      return (
        <Picker
          className="min-w-30"
          options={existingSubjects}
          placeholder="Keine"
          value={data.targetId ?? ''}
          onChange={(newId) => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'subjects',
              input: { targetId: newId || null },
            })
          }}
          required={false}
        />
      )
    },
    header: 'Identität',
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
              entityKey: 'subjects',
              input: {
                includeInImport: !data.includeImportValue,
              },
            })
          }}
        />
      )
    },
    header: 'Berücksichtigen',
    size: 160,
  }),
]

export const SubjectMapper: FC<SubjectMapperProps> = () => {
  const runSubjectNameMapper = useRunSubjectMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()
  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.subjects
  )
  const data = useImporterStore((state) => {
    return state
      .getSubjects()
      .filter((s) => showMatched || s.targetId === null)
      .map((s) => {
        const existingSubjects = new Map<Subject['id'], string>(
          state.existing?.subjects.map((subject) => [
            subject.id,
            subject.displayName,
          ]) ?? []
        )

        const targetLabel =
          existingSubjects.get(s.targetId || ('' as Subject['id'])) || ''

        return {
          displayName: s.displayName,
          id: s.sourceId,
          includeImportLabel: s.includeInImport ? 'Ja' : 'Nein',
          includeImportValue: s.includeInImport,
          targetId: s.targetId,
          targetLabel,
        } satisfies TableData
      })
  }, shallowArray)

  useEffectOnIdle(() => {
    runSubjectNameMapper()
  }, [runSubjectNameMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.subjects,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Fächer</Heading.Title>
            <Heading.Description>
              Ordne den importierten Fächernamen ihre bestehenden Identitäten
              zu. Nicht zugeordnete Fächernamen werden im Folgenden ignoriert.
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
        onSearchBarValueChange={(v) => setSearchbarValue('subjects', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('subjects', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('subjects', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('subjects', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
