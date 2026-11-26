import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { useEffect } from 'react'
import { range, unique } from 'remeda'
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

interface TableData {
  id: string
  gradeLevels: string
  index: number
  subjectDisplayName: string
  includeInExport: boolean
  sourceId: string
  totalStudents: number
}

const columnHelper = createColumnHelper<DataTableFeatures, TableData>()

const columns = [
  columnHelper.accessor('subjectDisplayName', {
    cell: (info) => info.getValue(),
    header: 'Fach',
  }),
  columnHelper.accessor('gradeLevels', {
    cell: (info) => info.getValue(),
    header: 'Stufen',
  }),
  columnHelper.accessor('totalStudents', {
    cell: (info) => info.getValue(),
    header: 'Schüler-Anzahl',
  }),
  columnHelper.accessor('index', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      const options = range(0, 9).map((name) => ({
        label: (name + 1).toString(),
        value: name.toString(),
      }))

      return (
        <SelectInput
          placeholder="Bezeichnung auswählen"
          options={options}
          value={info.getValue().toString()}
          onChange={([value]) => {
            if (!value) {
              return
            }
            updateEntityOverrides({
              batch: [
                {
                  entityId: info.row.original.sourceId,
                  overrides: { index: Number.parseInt(value, 10) },
                },
              ],
              entityKey: 'teachingGroups',
            })
          }}
        />
      )
    },
    header: 'Bezeichnung',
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
              entityKey: 'teachingGroups',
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

export const TeachingGroupSelector = () => {
  const includeEntityInExport = useIncludeEntityInExport()
  const setAllIncludeInExport = useSetAllIncludeInExport()
  const tableData: TableData[] = useImporterStore((state) => {
    const subjectMap = new Map(
      state.getSubjects().map((mapping) => [mapping.id, mapping])
    )

    const subjectItemMap = new Map(
      state
        .getSubjectItems()
        .filter((si) => si.includeInImport === true)
        .map((si) => [si.id, si])
    )

    const teachingGroups = state
      .getTeachingGroups()
      .filter((t) => t.includeInImport === true)

    return teachingGroups.flatMap((tg) => {
      const subjectItem = subjectItemMap.get(tg.subjectItemId)

      if (!subjectItem) {
        return []
      }

      const subjectDisplayName = subjectMap.get(
        subjectItem.subjectId
      )?.displayName

      if (!subjectDisplayName) {
        return []
      }

      return {
        gradeLevels: tg.gradeLevels.toSorted().join(', '),
        id: tg.id,
        includeInExport: tg.includeInExport,
        index: tg.index,
        sourceId: tg.sourceId,
        subjectDisplayName,
        totalStudents: unique(tg.students.map((s) => s.studentId)).length,
      } satisfies TableData
    })
  }, shallowArray)

  useEffect(() => {
    includeEntityInExport('teachingGroups', true)
  }, [includeEntityInExport])

  const searchbarValue = useImporterStore(
    (s) => s.meta.settings.searchbarValue.teachingGroups,
    shallow
  )
  const setSearchbarValue = useSetSearchbarValue()
  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Kursgruppen auswählen</Heading.Title>
            <Heading.Description>
              Wähle aus, welche Kursgruppen importiert werden sollen und passe
              die Daten an.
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
        onSearchBarValueChange={(v) => setSearchbarValue('teachingGroups', v)}
        renderMenuItems={() => (
          <>
            <DeselectAllButton
              onClick={() => setAllIncludeInExport('teachingGroups', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInExport('teachingGroups', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
