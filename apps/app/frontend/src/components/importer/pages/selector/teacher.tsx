import type { Subject } from '@repo/api/library/entites/subject/subject.js'
import { SelectInput } from '@repo/ui/components/forms/inputs/select.js'
import { Switch } from '@repo/ui/components/forms/inputs/switch.js'
import { TagSelector } from '@repo/ui/components/forms/inputs/tag-selector/index.js'
import type { Saluation } from '@repo/utils'
import { useEffect } from 'react'
import { shallow } from 'zustand/shallow'
import {
  createColumnHelper,
  DataTable,
  type DataTableFeatures,
  useTableState,
} from '@/components/data-table/index.js'
import { salutationOptions } from '@/features/teachers/sheets/edit-teacher-sheet/index.js'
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
import type { ImporterTeacherResult } from '../../store/types.js'

const columnHelper = createColumnHelper<
  DataTableFeatures,
  ImporterTeacherResult
>()

const columns = [
  columnHelper.accessor('salutation', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      return (
        <SelectInput
          placeholder="Anrede auswählen"
          options={salutationOptions}
          value={info.getValue()}
          onChange={([value]) => {
            if (!value) {
              return
            }

            updateEntityOverrides({
              batch: [
                {
                  entityId: info.row.original.sourceId,
                  overrides: { salutation: value as Saluation },
                },
              ],
              entityKey: 'teachers',
            })
          }}
        />
      )
    },
    header: 'Anrede',
    size: 120,
  }),
  columnHelper.accessor('firstName', {
    cell: (info) => info.getValue(),
    header: 'Vorname',
  }),
  columnHelper.accessor('lastName', {
    cell: (info) => info.getValue(),
    header: 'Nachname',
  }),
  columnHelper.accessor('alias', {
    cell: (info) => info.getValue().join(', '),
    header: 'Alias',
  }),
  columnHelper.accessor('subjectIds', {
    cell: (info) => {
      const updateEntityOverrides = useUpdateEntityOverrides()
      const orginalSubjectIds = info.row.original._originalSubjectIds
      const subjectIds = info.getValue()

      const subjects = useImporterStore((state) => {
        return (
          state.existing?.subjects.map((subject) => {
            return {
              displayName: subject.displayName,
              id: subject.id,
            }
          }) || []
        )
      }, shallowArray)

      return (
        <TagSelector
          options={subjects.map((s) => ({
            label: s.displayName,
            value: s.id,
          }))}
          pinnedOptions={orginalSubjectIds || []}
          value={subjectIds}
          onChange={(nextValues) => {
            updateEntityOverrides({
              batch: [
                {
                  entityId: info.row.original.sourceId,
                  overrides: {
                    subjectIds: nextValues as Subject['id'][],
                  },
                },
              ],
              entityKey: 'teachers',
            })
          }}
          placeholder="Fächer auswählen..."
        />
      )
    },
    header: 'Fächer',
    size: 2,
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
              entityKey: 'teachers',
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

export const TeacherSelector = () => {
  const includeEntityInExport = useIncludeEntityInExport()
  const setAllIncludeInExport = useSetAllIncludeInExport()
  const tableData: ImporterTeacherResult[] = useImporterStore((state) => {
    return state.getTeachers().filter((t) => t.includeInImport === true)
  }, shallowArray)

  const searchbarValue = useImporterStore((state) => {
    return state.meta.settings.searchbarValue.teachers
  }, shallow)
  const setSearchbarValue = useSetSearchbarValue()

  useEffect(() => {
    includeEntityInExport('teachers', true)
  }, [includeEntityInExport])

  const tableState = useTableState()

  return (
    <>
      <Heading.Root>
        <Heading.Items>
          <div>
            <Heading.Title>Lehrer auswählen</Heading.Title>
            <Heading.Description>
              Wähle aus, welche Lehrer importiert werden sollen und passe die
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
        onSearchBarValueChange={(v) => setSearchbarValue('teachers', v)}
        renderMenuItems={() => (
          <>
            <DeselectAllButton
              onClick={() => setAllIncludeInExport('teachers', false)}
            />
            <SelectAllButton
              onClick={() => setAllIncludeInExport('teachers', true)}
            />
          </>
        )}
        {...tableState}
      />
    </>
  )
}
