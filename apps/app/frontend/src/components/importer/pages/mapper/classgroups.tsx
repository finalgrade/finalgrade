import type { ClassGroup } from '@repo/api/library/entites/class-group/class-group.js'
import { createClassGroupDisplayName } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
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
  useRunClassGroupMapper,
  useSetAllIncludeInImport,
  useSetSearchbarValue,
  useSetShowMatched,
  useUpdateEntityMapping,
} from '../../store/store.jsx'

export type ClassGroupMapperProps = {
  children?: React.ReactNode
}

interface TableData {
  id: string
  gradeLevel: number
  index: number
  displayName: string
  targetId: ClassGroup['id'] | null
  targetLabel: string
  includeImportValue: boolean
  includeImportLabel: string
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('gradeLevel', {
    cell: (info) => info.getValue(),
    header: 'Stufe',
    size: 120,
  }),
  columnHelper.accessor('displayName', {
    cell: (info) => info.getValue(),
    header: 'Name',
    size: 120,
  }),
  arrowColumn,
  columnHelper.accessor('targetLabel', {
    cell: (info) => {
      const updateEntityMapping = useUpdateEntityMapping()
      const existingClassGroups = useImporterStore((state) => {
        return (
          state.existing?.classGroups
            .map((classGroup) => ({
              label: createClassGroupDisplayName({
                gradeLevel: classGroup.gradeLevel,
                index: classGroup.index,
              }),
              value: classGroup.id,
            }))
            .toSorted() ?? []
        )
      }, shallowArray)

      const data = info.row.original

      return (
        <Picker
          className="min-w-30"
          options={existingClassGroups}
          placeholder="Keine"
          value={data.targetId ?? ''}
          onChange={(newId) => {
            updateEntityMapping({
              entityId: data.id,
              entityKey: 'classGroups',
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
              entityKey: 'classGroups',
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

export const ClassGroupMapper: FC<ClassGroupMapperProps> = () => {
  const runClassGroupMapper = useRunClassGroupMapper()
  const setAllIncludeInImport = useSetAllIncludeInImport()
  const setShowMatched = useSetShowMatched()
  const showMatched = useImporterStore(
    (s) => s.meta.settings.showMatched.classGroups
  )
  const data: TableData[] = useImporterStore((state) => {
    const classGroupMap = new Map(
      state.existing?.classGroups.map((s) => [s.id, s])
    )

    return state
      .getClassGroups()
      .filter((s) => showMatched || s.targetId === null)
      .map((s) => {
        const target = s.targetId ? classGroupMap.get(s.targetId) : null

        const targetDisplayName = !target
          ? null
          : createClassGroupDisplayName({
              gradeLevel: target.gradeLevel,
              index: target.index,
            })

        return {
          displayName: createClassGroupDisplayName({
            gradeLevel: s.gradeLevel,
            index: s.index,
          }),
          gradeLevel: s.gradeLevel,
          id: s.sourceId,
          includeImportLabel: s.includeInImport ? 'Ja' : 'Nein',
          includeImportValue: s.includeInImport,
          index: s.index,
          targetId: s.targetId,
          targetLabel: targetDisplayName ?? '',
        } satisfies TableData
      })
  }, shallowArray)

  useEffectOnIdle(() => {
    runClassGroupMapper()
  }, [runClassGroupMapper])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.classGroups,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Klassen</Heading.Title>
            <Heading.Description>
              Ordne den importierten Klassen ihre bestehenden Identitäten zu.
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
        onSearchBarValueChange={(v) => setSearchbarValue('classGroups', v)}
        renderMenuItems={() => (
          <>
            <ToggleShowMatches
              isChecked={showMatched}
              onChange={(value) => setShowMatched('classGroups', value)}
            />
            <DeselectAllButton
              onClick={() => setAllIncludeInImport('classGroups', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInImport('classGroups', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
