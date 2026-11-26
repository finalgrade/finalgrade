import type { GradeLevel } from '@repo/api/library/entites/gradelevel/gradelevel.js'
import { classGroupIndexToLetter } from '@repo/api/library/services/document/helper/classgroup-displayname.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { useEffect } from 'react'
import { range } from 'remeda'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { useGradeLevelRange } from '@/components/forms/fields/gradelevels.jsx'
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
import type { ImporterClassGroupResult } from '../../store/types.js'

export const classGroupLetterOptions = range(0, 9).map((level) => ({
  label: classGroupIndexToLetter(level),
  value: level.toString(),
}))

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ImporterClassGroupResult
>()

const columns = [
  columnHelper.accessor('gradeLevel', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      const { gradeLevels } = useGradeLevelRange()

      const options = gradeLevels.map((level) => ({
        label: level.toString(),
        value: level.toString(),
      }))

      return (
        <SelectInput
          placeholder="Stufe auswählen"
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
                  overrides: {
                    gradeLevel: Number.parseInt(value, 10) as GradeLevel,
                  },
                },
              ],
              entityKey: 'classGroups',
            })
          }}
          required
        />
      )
    },
    header: 'Stufe',
    size: 120,
  }),
  columnHelper.accessor('index', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      return (
        <SelectInput
          placeholder="Bezeichnung auswählen"
          options={classGroupLetterOptions}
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
              entityKey: 'classGroups',
            })
          }}
          required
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
              entityKey: 'classGroups',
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

export const ClassGroupSelector = () => {
  const includeEntityInExport = useIncludeEntityInExport()
  const setAllIncludeInExport = useSetAllIncludeInExport()
  const tableData: ImporterClassGroupResult[] = useImporterStore((state) => {
    return state.getClassGroups().filter((t) => t.includeInImport === true)
  }, shallowArray)

  useEffect(() => {
    includeEntityInExport('classGroups', true)
  }, [includeEntityInExport])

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
            <Heading.Title>Klassen auswählen</Heading.Title>
            <Heading.Description>
              Wähle aus, welche Klassen importiert werden sollen und passe die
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
        onSearchBarValueChange={(v) => setSearchbarValue('classGroups', v)}
        renderMenuItems={() => (
          <>
            <DeselectAllButton
              onClick={() => setAllIncludeInExport('classGroups', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInExport('classGroups', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
